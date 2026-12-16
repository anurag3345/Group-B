import io
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import core, db
app = FastAPI(title="TrekSafe Nepal"); R = core.Retriever()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
DISCLAIMER = "AI-generated from verified documents. Confirm safety decisions with a licensed trekking guide."
class Chat(BaseModel): question: str; lang: str = "en"; history: list = []
class Plan(BaseModel): trek: str = "langtang"; days: int = 7; budget: int = 40000; season: str = "spring"; fitness: str = "beginner"
class Fb(BaseModel): rating: int; comment: str = ""
def need(t):
    if t not in core.TREKS: raise HTTPException(404, "Unknown trek")
@app.get("/api/treks")
def treks(): return {k: {x: v[x] for x in ("name", "level", "region", "max_alt", "site", "photo", "blurb")} for k, v in core.TREKS.items()}
@app.post("/api/chat")
def chat(c: Chat):
    hits = R.search(c.question); text, used = core.reply(c.question, c.lang, hits, c.history)
    src = list({h["url"] or h["source"]: dict(title=h["source"], url=h["url"]) for h in hits}.values())[:3] if used else []
    db.log("chat_log", lang=c.lang, question=c.question, answer=text, sources=src)
    return dict(answer=text, sources=src, disclaimer=DISCLAIMER if used else "", ai_enabled=not core.LAST_ERR, ai_error=core.LAST_ERR)
@app.post("/api/itinerary")
def it(p: Plan):
    need(p.trek); r = core.itinerary(p.trek, p.days, p.budget, p.season, p.fitness); r["trek_id"] = p.trek; r["season"] = p.season
    r["plan_id"] = db.log("plans", trek_id=p.trek, data=r); return r
@app.get("/api/altitude/{trek}")
def alt(trek: str): need(trek); return core.altitude_check(trek)
@app.get("/api/packing/{trek}")
def pack(trek: str, season: str = "spring"): need(trek); return core.packing(trek, season)
@app.get("/api/history")
def hist(): return db.recent()
@app.post("/api/feedback")
def fb(f: Fb): return {"id": db.log("feedback", rating=f.rating, comment=f.comment)}
@app.get("/api/plans/{pid}/pdf")
def pdf(pid: int):
    import json
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas
    row = db.one("plans", pid)
    if not row: raise HTTPException(404, "Plan not found")
    p = json.loads(row["data"]); b = io.BytesIO(); c = canvas.Canvas(b, pagesize=A4); y = 800
    def line(t, size=11, gap=18):
        nonlocal y; c.setFont("Helvetica", size); c.drawString(50, y, t[:95]); y -= gap
    line(f"TrekSafe Nepal - {p['trek']} itinerary", 18, 30)
    line(f"Estimated cost: NPR {p['estimate_npr']:,} ({'within' if p['within_budget'] else 'over'} budget)")
    y -= 8; line("Day-by-day plan", 14, 24)
    for d in p["plan"]: line(f"Day {d['day']}: {d['place']} - sleep at {d['altitude']:,} m")
    for w in p["altitude"]: line(f"AMS WATCH Day {w['day']} {w['place']}: +{w['gain']} m. Rest, hydrate, descend if symptoms.")
    for n in p["notes"]: line("Note: " + n)
    y -= 8; line("Packing list", 14, 24)
    for i in core.packing(p["trek_id"], p.get("season", "spring")): line("- " + i)
    y -= 10; line("Planning aid only. Confirm safety decisions with a licensed trekking guide.", 9)
    c.save(); b.seek(0)
    return StreamingResponse(b, media_type="application/pdf", headers={"Content-Disposition": f"attachment; filename=treksafe-plan-{pid}.pdf"})

import time, os
_st = {"t": 0, "v": None}
@app.get("/api/status")
def status():
    if not os.getenv("GEMINI_API_KEY"): return dict(ai=False, reason="No GEMINI_API_KEY found in backend/.env", chunks=len(R.chunks), embeddings=bool(R.col))
    if time.time() - _st["t"] > 60:
        try: core.gemini("Reply OK", [{"role": "user", "parts": [{"text": "ping"}]}]); _st["v"] = dict(ai=True, model=core.MODEL)
        except Exception as e: _st["v"] = dict(ai=False, reason=str(e))
        _st["t"] = time.time()
    return dict(_st["v"], chunks=len(R.chunks), embeddings=bool(R.col))
