"""Run from backend/:   python -m pytest -q
No test calls Gemini or writes to the real database. The e5 test is skipped where chromadb is not installed."""
import importlib.util
import os
import tempfile

os.environ["TREKSAFE_DB"] = os.path.join(tempfile.mkdtemp(), "test.db")
os.environ["TREKSAFE_RETRIEVER"] = "keyword"
os.environ["DATABASE_URL"] = ""  # never the real online database

import pytest
import requests
from fastapi.testclient import TestClient

import app as api
import core
import db


@pytest.fixture(autouse=True)
def offline(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setattr(api, "_calls", type(api._calls)(api._calls.default_factory))


@pytest.fixture
def web():
    return TestClient(api.app)


# ---------- altitude ----------
def test_ams_flags_langtang_day3(): assert core.altitude_check("langtang")["warnings"][0]["place"] == "Langtang"
def test_poon_hill_safe(): assert not core.altitude_check("poon-hill")["warnings"]


# ---------- itinerary ----------
@pytest.mark.parametrize("trek", core.TREKS)
@pytest.mark.parametrize("days", range(1, core.MAX_DAYS + 1))
def test_plan_uses_the_days_asked_for(trek, days):
    p = core.itinerary(trek, days, 10**6, "spring", "fit")
    assert p["days"] == len(p["plan"]) == max(days, core.min_days(trek))
    assert [d["day"] for d in p["plan"]] == list(range(1, p["days"] + 1))
    assert max(d["altitude"] for d in p["plan"]) == max(a for _, a in core.TREKS[trek]["stops"])  # always reaches the top stop
    assert p["estimate_npr"] == core.TREKS[trek]["permits"] + core.TREKS[trek]["per_day"] * p["days"]
    assert any(n["code"] == "too_short" for n in p["notes"]) == (days < core.min_days(trek))


def test_extra_days_become_rest_nights_after_the_steepest_gains():
    p = core.itinerary("ebc", 12, 10**6, "spring", "fit")
    assert next(n for n in p["notes"] if n["code"] == "rest_added")["params"]["places"] == ["Dingboche", "Lobuche"]
    after = {p["plan"][i]["place"]: p["plan"][i + 1]["status"] for i, d in enumerate(p["plan"]) if d["status"] == "warn"}
    assert set(after.values()) == {"rest"}


def test_notes():
    codes = lambda *a: {n["code"] for n in core.itinerary(*a)["notes"]}
    assert {"over_budget", "beginner_high", "winter"} <= codes("ebc", 12, 10000, "winter", "beginner")
    assert "winter" not in codes("ebc", 12, 10**6, "october", "fit") and "winter" not in codes("ebc", 12, 10**6, "nov", "fit")


def test_packing():
    ids = lambda *a: [i["id"] for i in core.packing(*a)]
    assert "bag15" in ids("ebc", "winter") and "bag10" not in ids("ebc", "winter")
    assert "leech" in ids("poon-hill", "monsoon")


# ---------- retrieval ----------
def test_retrieval(): assert any("500" in h["text"] for h in api.R.search("how much sleeping altitude gain per day"))


@pytest.mark.skipif(not importlib.util.find_spec("chromadb"), reason="local embedding model not installed")
def test_local_embeddings():
    r = core.Retriever("e5")
    assert r.mode == "e5"
    for q, name in [("How hard is the Poon Hill trek and how high is Ghorepani?", "Poon Hill"), ("Mardi Himal High Camp altitude risk", "Mardi Himal"),
                    ("Langtang Lama Hotel to Langtang Village altitude gain", "Langtang"), ("ランタンの許可証は？", "Permits"), ("랑탕 트레킹 고도", "Langtang")]:
        assert any(name in h["source"] for h in r.search(q, 3)), q


def test_open_trek_steers_an_unnamed_question():
    assert any(h["trek"] == "Everest Base Camp" for h in api.R.search("what should I pack", trek="ebc"))


def test_follow_up_keeps_its_subject():
    assert any(h["trek"] == "Mardi Himal" for h in api.R.search("how high is the camp", trek="ebc", before="Tell me about Mardi Himal"))


def test_every_passage_has_a_saved_vector():
    import json
    with open(core.VECTORS, encoding="utf-8") as f: saved = json.load(f)["vectors"]
    assert {core.chunk_key(c["text"]) for c in core.load_chunks()} <= set(saved), "run python data_pipeline/build_vectors.py"


# ---------- chat ----------
def test_greeting_not_nonsense():
    for q, lang in [("Hi", "en"), ("こんにちは", "ja")]:
        text, used, error = core.reply(q, lang, [])
        assert "TrekSafe" in text and not used and error


def test_api_key_never_reaches_the_browser(web, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "secret-key-123")
    seen = []
    def broken(url, **kw):
        seen.append((url, kw.get("params")))
        raise requests.ConnectionError(f"failed: {url} {kw}")
    monkeypatch.setattr(requests, "post", broken)
    r = web.post("/api/chat", json={"question": "Permits for Langtang?"})
    assert r.status_code == 200 and r.json()["answer"] and r.json()["ai_error"]
    assert "secret-key-123" not in r.text and "secret-key-123" not in str(seen)


def test_overloaded_model_falls_through(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "k"); monkeypatch.setenv("GEMINI_MODEL", "busy"); monkeypatch.setattr(core, "MODEL", None)
    class R:
        def __init__(s, code, body): s.status_code, s.body, s.text = code, body, str(body)
        def json(s): return s.body
    monkeypatch.setattr(requests, "post", lambda url, **kw: R(503, {"error": {"message": "overloaded"}}) if "busy" in url else
                        R(200, {"candidates": [{"content": {"parts": [{"text": "hello"}]}}]}))
    assert core.gemini("s", []) == "hello" and core.MODEL == core.PREF[0]


# ---------- API ----------
def test_api_flow(web):
    treks = web.get("/api/treks").json()
    assert len(treks) == 5 and treks["ebc"]["min_days"] == 10
    assert web.post("/api/itinerary", json={"trek": "langtang"}).json()["days"] == 7
    assert web.post("/api/chat", json={"question": "How much altitude gain per day?"}).json()["sources"]
    assert len(web.get("/api/packing/ebc?season=winter").json()) > 8
    assert sum(s["passages"] for s in web.get("/api/sources").json()) == len(api.R.chunks)
    assert web.post("/api/feedback", json={"rating": 5}).json()["id"]
    assert web.get("/api/status").json()["ai"] is False


@pytest.mark.parametrize("trek,days", [("poon-hill", 4), ("ebc", 21)])
def test_pdf(web, trek, days):
    r = web.get(f"/api/itinerary.pdf?trek={trek}&days={days}&season=winter")
    assert r.headers["content-type"] == "application/pdf" and r.content[:5] == b"%PDF-"


def test_bad_input_is_refused(web):
    assert web.get("/api/altitude/k2").status_code == 404
    assert web.post("/api/itinerary", json={"trek": "ebc", "days": 0}).status_code == 422
    assert web.post("/api/feedback", json={"rating": 9}).status_code == 422
    assert web.post("/api/chat", json={"question": "   "}).status_code == 422
    assert web.post("/api/chat", json={"question": "x" * 900}).status_code == 422


def test_rate_limit(web):
    codes = [web.post("/api/feedback", json={"rating": 4}).status_code for _ in range(6)]
    assert codes == [200] * 5 + [429]


def test_history_is_private_when_hosted(web, monkeypatch):
    assert web.get("/api/history").status_code == 200
    monkeypatch.setattr(db, "HOSTED", True)
    assert web.get("/api/history").status_code == 404


def test_answer_that_names_a_document_keeps_its_link(monkeypatch):
    hits = [dict(source="Wikipedia", text="AMS", url="https://en.wikipedia.org/wiki/Altitude_sickness")]
    monkeypatch.setenv("GEMINI_API_KEY", "test")
    monkeypatch.setattr(core, "gemini", lambda *a, **k: "Wikipediaによると、頭痛や吐き気です。 [[NOSRC]]")
    text, used, error = core.reply("高山病はどんな症状ですか？", "ja", hits)
    assert used and not error and "NOSRC" not in text
    monkeypatch.setattr(core, "gemini", lambda *a, **k: "Hello! Which trek? [[NOSRC]]")
    assert core.reply("hi", "en", hits)[1] is False


def test_feedback_that_cannot_be_saved_is_not_confirmed(web, monkeypatch):
    def down(*a): raise OSError("password=secret")
    monkeypatch.setattr(db, "save_feedback", down)
    r = web.post("/api/feedback", json={"rating": 5})
    assert r.status_code == 500 and "secret" not in r.text


def test_status_says_whether_feedback_is_kept(web, monkeypatch):
    monkeypatch.setattr(db, "HOSTED", True)
    assert web.get("/api/status").json()["feedback_kept"] is False
    monkeypatch.setenv("DATABASE_URL", "postgres://x")
    assert web.get("/api/status").json()["feedback_kept"] is True
