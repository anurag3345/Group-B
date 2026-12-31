"""TrekSafe Nepal API."""
import json
import os
import time
from collections import defaultdict, deque
from typing import Literal

from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response
from pydantic import BaseModel, Field

import core
import db
from pdf import build_pdf

app = FastAPI(title="TrekSafe Nepal", docs_url="/api/docs", openapi_url="/api/openapi.json")
R = core.Retriever()
DISCLAIMER = "AI-generated from verified documents. Confirm safety decisions with a licensed trekking guide."


class Turn(BaseModel):
    role: Literal["user", "model"]
    text: str = Field(max_length=6000)


class Chat(BaseModel):
    question: str = Field(min_length=1, max_length=800)
    lang: Literal["en", "ne", "ja", "zh", "ko"] = "en"
    history: list[Turn] = Field(default=[], max_length=20)
    trek: str | None = None


class Plan(BaseModel):
    trek: str = "langtang"
    days: int = Field(7, ge=1, le=core.MAX_DAYS)
    budget: int = Field(40000, ge=0, le=10_000_000)
    season: str = Field("spring", max_length=20)
    fitness: str = Field("beginner", max_length=20)


class Feedback(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str = Field("", max_length=1000)


_calls = defaultdict(deque)


def limit(per_minute):
    """A small per-visitor limit, so one visitor cannot use up the Gemini quota. Counted per server instance."""
    def check(request: Request):
        ip = request.headers.get("x-forwarded-for", "").split(",")[0].strip() if db.HOSTED else ""
        ip = ip or (request.client.host if request.client else "?")
        now, calls = time.time(), _calls[(request.url.path, ip)]
        while calls and now - calls[0] > 60: calls.popleft()
        if len(calls) >= per_minute: raise HTTPException(429, "Too many requests. Wait a minute and try again.")
        calls.append(now)
        if len(_calls) > 5000: _calls.clear()
    return Depends(check)


def need(trek):
    if trek not in core.TREKS: raise HTTPException(404, "Unknown trek")


@app.get("/api/treks")
def treks():
    keys = ("name", "level", "region", "high_point", "site", "blurb", "per_day", "permits")
    return {k: dict({x: t[x] for x in keys}, max_alt=max(a for _, a in t["stops"]), min_days=core.min_days(k)) for k, t in core.TREKS.items()}


@app.post("/api/chat", dependencies=[limit(15)])
def chat(c: Chat):
    question = c.question.strip()
    if not question: raise HTTPException(422, "Empty question")
    before = next((t.text for t in reversed(c.history) if t.role == "user"), "")
    hits = R.search(question, trek=c.trek, before=before)
    text, used, error = core.reply(question, c.lang, hits, [t.model_dump() for t in c.history], c.trek)
    sources = list({h["url"] or h["source"]: dict(title=h["source"], url=h["url"]) for h in hits}.values())[:3] if used else []
    if not db.HOSTED: db.log("chat_log", lang=c.lang, question=question, answer=text, sources=sources)
    return dict(answer=text, sources=sources, disclaimer=DISCLAIMER if used else "", ai_enabled=not error, ai_error=error)


@app.post("/api/itinerary")
def itinerary(p: Plan):
    need(p.trek)
    plan = core.itinerary(p.trek, p.days, p.budget, p.season, p.fitness)
    if not db.HOSTED: db.log("plans", trek_id=p.trek, data=plan)
    return plan


@app.get("/api/itinerary.pdf")
def itinerary_pdf(trek: str, days: int = Query(7, ge=1, le=core.MAX_DAYS), budget: int = Query(40000, ge=0, le=10_000_000),
                  season: str = Query("spring", max_length=20), fitness: str = Query("beginner", max_length=20)):
    """Built from the plan's own inputs, so it works on any server instance and the link can be shared."""
    need(trek)
    plan = core.itinerary(trek, days, budget, season, fitness)
    return Response(build_pdf(plan, core.packing(trek, season)), media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="treksafe-{trek}-{plan["days"]}-days.pdf"'})


@app.get("/api/altitude/{trek}")
def altitude(trek: str):
    need(trek)
    return core.altitude_check(trek)


@app.get("/api/packing/{trek}")
def pack(trek: str, season: str = "spring"):
    need(trek)
    return core.packing(trek, season)


@app.get("/api/sources")
def sources():
    return R.sources()


@app.post("/api/feedback", dependencies=[limit(5)])
def feedback(f: Feedback):
    # Without an online database, hosted storage is wiped between instances: the log line is then the only copy.
    if db.HOSTED and not db.online(): print("FEEDBACK", json.dumps(f.model_dump(), ensure_ascii=False), flush=True)
    try: return {"id": db.save_feedback(f.rating, f.comment)}
    except Exception as e:
        print("FEEDBACK NOT SAVED:", type(e).__name__, flush=True)
        raise HTTPException(500, "Feedback could not be saved. Try again.")


@app.get("/api/history")
def history():
    # Other people's questions: only for the team's own machine.
    if db.HOSTED: raise HTTPException(404, "Not found")
    return db.recent()


_status = {"at": 0.0, "value": None}


@app.get("/api/status")
def status():
    if time.time() - _status["at"] > 300 or not _status["value"]["ai"]:
        _status.update(at=time.time(), value=core.gemini_status())
    return dict(_status["value"], chunks=len(R.chunks), retriever=R.mode, feedback_kept=bool(db.online()) or not db.HOSTED)
