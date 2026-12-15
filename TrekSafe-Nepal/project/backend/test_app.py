import core
def test_ams_flags_langtang_day3(): assert core.altitude_check("langtang")["warnings"][0]["place"] == "Langtang"
def test_poon_hill_safe(): assert not core.altitude_check("poon-hill")["warnings"]
def test_budget_note(): assert core.itinerary("ebc", 7, 10000, "spring", "beginner")["notes"]
def test_retrieval(): assert any("500" in h["text"] for h in core.Retriever().search("how much sleeping altitude gain per day", 4))
import os, tempfile
os.environ["TREKSAFE_DB"] = tempfile.mktemp(suffix=".db")
def test_api_flow():
    from fastapi.testclient import TestClient; import importlib, db, core; importlib.reload(core)
    import app; c = TestClient(app.app)
    assert len(c.get("/api/treks").json()) == 5
    p = c.post("/api/itinerary", json={"trek": "langtang"}).json()
    assert c.get(f"/api/plans/{p['plan_id']}/pdf").headers["content-type"] == "application/pdf"
    assert c.post("/api/chat", json={"question": "How much altitude gain per day?"}).json()["answer"]
    assert len(c.get("/api/packing/ebc?season=winter").json()) > 8

def test_thin_treks_now_covered():
    R = core.Retriever()
    for q, name in [("How hard is the Poon Hill trek and how high is Ghorepani?", "Poon Hill"), ("Mardi Himal High Camp altitude risk", "Mardi Himal"), ("Langtang Lama Hotel to Langtang Village altitude gain", "Langtang")]:
        assert any(name in h["source"] for h in R.search(q, 3)), q
def test_greeting_not_nonsense():
    os.environ.pop("GEMINI_API_KEY", None)
    t, used = core.reply("Hi", "en", [], []); assert "TrekSafe" in t and not used
    t, used = core.reply("こんにちは", "ja", [], []); assert "TrekSafe" in t
