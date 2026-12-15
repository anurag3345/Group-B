import os, glob, re, requests, db

def _env():
    p = os.path.join(os.path.dirname(__file__), '.env')
    if os.path.exists(p):
        for l in open(p):
            if '=' in l and not l.startswith('#'): k, v = l.strip().split('=', 1); os.environ.setdefault(k, v.strip('"\' '))
_env()
SEED = {
 "poon-hill": dict(site="https://www.welcomenepal.com", blurb="Short Annapurna sunrise trek with Himalayan panoramas over rhododendron forest.", name="Poon Hill", level="Beginner", region="Annapurna", per_day=4500, permits=5000, stops=[("Tikhedhunga",1540),("Ghorepani",2860),("Tadapani",2630),("Ghandruk",1940)]),
 "mardi-himal": dict(site="https://www.welcomenepal.com", blurb="Quiet ridge route with close views of Machapuchare.", name="Mardi Himal", level="Moderate", region="Annapurna", per_day=4800, permits=5000, stops=[("Pothana",1890),("Forest Camp",2550),("Low Camp",3050),("High Camp",3580),("Acclimatize",3580)]),
 "langtang": dict(site="https://www.welcomenepal.com", blurb="Valley trek close to Kathmandu with Tamang culture and glacier views.", name="Langtang Valley", level="Moderate", region="Langtang", per_day=4500, permits=5000, stops=[("Syabrubesi",1550),("Lama Hotel",2470),("Langtang",3430),("Kyanjin Gompa",3870),("Acclimatize",3870)]),
 "abc": dict(site="https://www.welcomenepal.com", blurb="Classic amphitheatre of peaks ringed around Annapurna Sanctuary.", name="Annapurna Base Camp", level="Moderate", region="Annapurna", per_day=5000, permits=5000, stops=[("Chhomrong",2170),("Dovan",2600),("Deurali",3200),("Machapuchare BC",3700),("Annapurna BC",4130)]),
 "ebc": dict(site="https://www.welcomenepal.com", blurb="Iconic Khumbu route to the foot of Everest; needs careful acclimatization.", name="Everest Base Camp", level="High Altitude", region="Khumbu", per_day=6500, permits=5000, stops=[("Phakding",2610),("Namche",3440),("Namche (rest)",3440),("Tengboche",3860),("Dingboche",4410),("Lobuche",4940),("Gorak Shep",5164)]),
}
db.init(SEED); TREKS = db.load()
PACK = {'base': ['Broken-in trekking boots','Warm down jacket','Rain shell','Headlamp + spare batteries','Water purification tablets','First-aid kit + altitude meds (ask doctor)','Sunscreen, sunglasses, hat','Passport copies, TIMS + park permits'],
 'spring': ['Light layers','Sun hat'], 'autumn': ['Mid-weight fleece','Sun hat'], 'winter': ['-10C sleeping bag','Insulated gloves','Crampons for high passes'], 'monsoon': ['Poncho + pack cover','Leech socks'], 'high': ['-15C sleeping bag','Diamox discussion with doctor','Extra rest-day buffer']}
def packing(trek_id, season):
    s = season.lower(); k = 'spring' if s in ('march','april','may','spring') else 'autumn' if s in ('oct','october','nov','november','autumn') else 'monsoon' if s in ('june','july','august','monsoon') else 'winter'
    return PACK['base'] + PACK[k] + (PACK['high'] if TREKS[trek_id]['level'] == 'High Altitude' else [])
def altitude_check(trek_id):
    t = TREKS[trek_id]; rows = []; prev = None
    for i, (n, a) in enumerate(t["stops"], 1):
        gain = 0 if prev is None else a - prev
        status = "rest" if prev is not None and gain == 0 else ("warn" if a > 3000 and gain > 500 else "safe")
        rows.append(dict(day=i, place=n, altitude=a, gain=gain, status=status)); prev = a
    return dict(trek=t["name"], rule="Above 3,000 m, sleep no more than 500 m higher per day; rest every 3-4 days.",
                days=rows, warnings=[r for r in rows if r["status"] == "warn"])
def itinerary(trek_id, days, budget, season, fitness):
    t = TREKS[trek_id]; stops = t["stops"][:max(days, 1)]
    cost = t["permits"] + t["per_day"] * days
    notes = []
    if season.lower() not in ("spring", "march", "april", "may", "autumn", "october", "november"): notes.append("Off-peak season: expect cold or rain; allow spare days.")
    if fitness.lower().startswith("beginner") and t["level"] == "High Altitude": notes.append("Not recommended for beginners without prior altitude experience.")
    if cost > budget: notes.append(f"Estimated NPR {cost:,} exceeds your budget of NPR {budget:,}.")
    return dict(trek=t["name"], estimate_npr=cost, within_budget=cost <= budget, notes=notes,
                plan=[dict(day=i+1, place=n, altitude=a) for i, (n, a) in enumerate(stops)], altitude=altitude_check(trek_id)["warnings"])
# ---------- RAG ----------
import json
MD_URL = {"ams.md": "https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html", "permits.md": "https://ntb.gov.np", "conditions.md": "https://english.onlinekhabar.com/langtang-and-manaslu-trekking-routes-reopen-taan-issues-safety-advisory.html"}
TREKW = {"poon": {"Poon Hill", "Annapurna"}, "mardi": {"Mardi Himal", "Annapurna"}, "langtang": {"Langtang"}, "annapurna": {"Annapurna"}, "abc": {"Annapurna"}, "everest": {"Everest Base Camp"}, "ebc": {"Everest Base Camp"}}
STOP = set("the a an is to in of and for i what how do does need much many are my on it can".split())
def load_chunks():
    d = os.path.join(os.path.dirname(__file__), "data"); out = []
    for l in open(os.path.join(d, "chunks.jsonl"), encoding="utf-8-sig"):
        r = json.loads(l); out.append(dict(text=r["text"], source=r["source_name"], title=r["title"], url=r["url"], trek=r["trek"], topic=r["topic"]))
    for f in glob.glob(os.path.join(d, "*.md")):
        t, body = open(f, encoding="utf-8").read().split("\n", 1); t = t.lstrip("# ").strip(); meta = {}
        while body.split(":", 1)[0] in ("URL", "TREK", "TOPIC"): l, body = body.split("\n", 1); k, v = l.split(":", 1); meta[k] = v.strip()
        out.append(dict(text=body.strip(), source=t, title=t, url=meta.get("URL", MD_URL.get(os.path.basename(f), "")), trek=meta.get("TREK", "General"), topic="verified" if "TOPIC" not in meta else meta["TOPIC"], verified=True))
    return out
class Retriever:
    def __init__(self):
        self.chunks = load_chunks(); self.col = None
        try:
            import chromadb; from sentence_transformers import SentenceTransformer
            self.m = SentenceTransformer("intfloat/multilingual-e5-small")
            self.col = chromadb.Client().create_collection("trek")
            self.col.add(ids=[str(i) for i in range(len(self.chunks))], documents=[c["text"] for c in self.chunks],
                         embeddings=self.m.encode(["passage: " + c["text"] for c in self.chunks]).tolist())
        except Exception as e: print("Embeddings unavailable, keyword fallback:", e)
    def search(self, q, k=4):
        n = min(k * 4, len(self.chunks))
        if self.col: ids = [int(i) for i in self.col.query(query_embeddings=self.m.encode(["query: " + q]).tolist(), n_results=n)["ids"][0]]
        else:
            qs = set(re.findall(r"\w+", q.lower())) - STOP
            ids = sorted(range(len(self.chunks)), key=lambda i: -len(qs & set(re.findall(r"\w+", self.chunks[i]["text"].lower()))))[:n]
        want = set().union(*[v for w, v in TREKW.items() if w in re.findall(r"\w+", q.lower())]) | {"General"}
        return sorted([self.chunks[i] for i in ids], key=lambda c: (c["trek"] not in want, not c.get("verified")))[:k]
def extract(q, hits, n=4, strict=False):
    qs = set(re.findall(r"\w+", q.lower())) - STOP; sents = []
    for h in hits:
        for s in re.split(r"(?<=[.!?])\s+", h["text"]):
            if 40 < len(s) < 400: sents.append((len(qs & set(re.findall(r"\w+", s.lower()))), s))
    best = sorted(sents, key=lambda x: -x[0])[:n]
    need = 1 if len(qs) <= 2 else 2
    if not best or best[0][0] < (need if strict else 1): best = [] if strict else sents[:3]
    return "\n".join("• " + s for _, s in best)
LANGS = {"en": "English", "ne": "Nepali", "ja": "Japanese", "zh": "Chinese", "ko": "Korean"}
def answer(q, lang, hits):
    ctx = "\n\n".join(f"[{h['source']}] {h['text']}" for h in hits)
    key = os.getenv("GEMINI_API_KEY")
    if not key: return "Based on verified documents:\n" + extract(q, hits) + ("" if lang == "en" else f"\n\n(Add GEMINI_API_KEY to .env to get this answer in {LANGS.get(lang)}.)")
    prompt = (f"You are TrekSafe Nepal. Answer ONLY from the context, in {LANGS.get(lang,'English')}. If the context is insufficient, say "
              f"'I do not have enough information'. If sources disagree (for example on permits or fees), say they disagree and tell the user to confirm with the Nepal Tourism Board or TAAN. Keep it under 200 words.\nContext:\n{ctx}\n\nQuestion: {q}")
    try:
        r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{os.getenv('GEMINI_MODEL','gemini-3.8-flash')}:generateContent?key={key}",
                          json={"contents": [{"parts": [{"text": prompt}]}]}, timeout=30)
        return r.json()["candidates"][0]["content"]["parts"][0]["text"]
    except Exception as e:
        print("GEMINI ERROR:", e, "| response:", getattr(r, "text", "")[:300] if "r" in dir() else ""); return "Based on verified documents:\n" + extract(q, hits)

# ---------- Hybrid chat: friendly conversation + grounded trek advice ----------
GREET = re.compile(r"^\s*(hi+|hello+|hey+|yo|namaste|namaskar|good (morning|afternoon|evening)|thanks?|thank you|ok(ay)?|bye|who are you|what are you|how are you|what can you do|help)\W*$|^\s*(こんにちは|こんばんは|ありがとう|你好|您好|谢谢|謝謝|안녕|감사|नमस्ते|नमस्कार|धन्यवाद)", re.I)
HI = {"en": "Hi! I'm TrekSafe, your Nepal trekking guide. Ask me about routes, permits, altitude safety, costs or what to pack.",
      "ne": "नमस्ते! म TrekSafe हुँ, तपाईंको नेपाल ट्रेकिङ गाइड। मार्ग, अनुमति, उचाइ सुरक्षा, खर्च वा प्याकिङबारे सोध्नुहोस्।",
      "ja": "こんにちは！TrekSafeです。ルート、許可証、高度の安全、費用、持ち物など、ネパールのトレッキングについて何でも聞いてください。",
      "zh": "你好！我是TrekSafe，您的尼泊尔徒步向导。可以问我路线、许可证、海拔安全、费用和装备。",
      "ko": "안녕하세요! 네팔 트레킹 가이드 TrekSafe입니다. 코스, 허가증, 고도 안전, 비용, 준비물을 물어보세요."}
SYSTEM = """You are TrekSafe Nepal, a warm, down-to-earth trekking guide and travel companion. Always reply in {language}. Keep answers short (under 150 words), natural and friendly, like a knowledgeable guide chatting with a traveller.
How to answer:
1. Greetings, thanks, "who are you", small talk: reply naturally in one or two sentences and invite a trek question. Do not use the context for these.
2. Questions about Nepal trekking (routes, permits, fees, altitude, AMS, seasons, costs, packing, safety): use the CONTEXT for facts, numbers, fees and rules. Mention the source name briefly when stating a fee or rule. If the context does not cover it, say what you are not sure of and suggest confirming with the Nepal Tourism Board or TAAN. You may add common-sense trekking tips, but never invent permit fees, altitudes or legal rules. If sources disagree, say so.
3. General travel questions about Nepal (food, culture, Kathmandu, Pokhara): answer helpfully from general knowledge, but keep it brief and link back to trekking when natural.
4. Clearly unrelated topics (sports results, politics, coding, homework): one polite sentence that you focus on Nepal trekking, then offer a trek-related suggestion.
5. Safety: if someone describes altitude sickness symptoms or an emergency, tell them clearly to stop ascending, descend, and contact their guide or rescue services.
6. If your answer did NOT use the CONTEXT (rules 1, 3, 4), end your reply with the exact token [[NOSRC]]."""
LAST_ERR = ""; MODEL = None; BASE = "https://generativelanguage.googleapis.com/v1beta"
PREF = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]
DOMAIN = re.compile(r"trek|permit|altitude|ams|season|cost|budget|pack|route|poon|mardi|langtang|annapurna|everest|ebc|abc|tims|acap|beginner|sickness|nepal|guide|himal|camp|sleep|fee", re.I)
def gemini(system, contents):
    """One Gemini call. If the configured model does not exist, it finds a working Flash model automatically."""
    global MODEL
    key = os.getenv("GEMINI_API_KEY")
    body = {"system_instruction": {"parts": [{"text": system}]}, "contents": contents, "generationConfig": {"temperature": 0.4, "maxOutputTokens": 2048}}
    go = lambda m: requests.post(f"{BASE}/models/{m}:generateContent", params={"key": key}, json=body, timeout=45)
    m = MODEL or os.getenv("GEMINI_MODEL") or PREF[0]; r = go(m)
    if r.status_code in (400, 404) and "key" not in r.text.lower()[:200]:
        names = [x["name"].split("/")[-1] for x in requests.get(f"{BASE}/models", params={"key": key, "pageSize": 200}, timeout=30).json().get("models", []) if "generateContent" in x.get("supportedGenerationMethods", [])]
        pick = next((p for p in PREF if p in names), next((n for n in names if "flash" in n and not re.search("tts|image|live|audio|embed|robotics|omni|preview", n)), None))
        if pick and pick != m: m = pick; r = go(pick)
    if r.status_code != 200:
        try: msg = r.json()["error"]["message"]
        except Exception: msg = r.text[:150]
        raise RuntimeError(f"{r.status_code}: {msg[:200]}")
    parts = r.json()["candidates"][0]["content"]["parts"]
    t = "".join(p.get("text", "") for p in parts if not p.get("thought")).strip()
    if not t: raise RuntimeError("Gemini returned an empty answer")
    MODEL = m; return t
def reply(q, lang, hits, history=()):
    global LAST_ERR; LAST_ERR = ""
    if os.getenv("GEMINI_API_KEY"):
        try:
            ctx = "\n\n".join(f"[{h['source']}] {h['text']}" for h in hits)
            hist = [m for m in list(history)[-6:] if m.get("text")]
            while hist and hist[0]["role"] != "user": hist.pop(0)
            contents = [{"role": "user" if m["role"] == "user" else "model", "parts": [{"text": m["text"][:1500]}]} for m in hist]
            contents.append({"role": "user", "parts": [{"text": f"CONTEXT:\n{ctx}\n\nUSER MESSAGE: {q}"}]})
            t = gemini(SYSTEM.format(language=LANGS.get(lang, "English")), contents)
            return t.replace("[[NOSRC]]", "").strip(), "[[NOSRC]]" not in t
        except Exception as e:
            LAST_ERR = str(e); print("GEMINI ERROR:", e)
    else: LAST_ERR = "No GEMINI_API_KEY found in backend/.env"
    if GREET.search(q): return HI.get(lang, HI["en"]), False
    txt = extract(q, hits, strict=not DOMAIN.search(q))
    if not txt: return HI.get(lang, HI["en"]), False
    return "Here is what the verified documents say:\n" + txt + ("" if lang == "en" else f"\n\n(Gemini is needed to answer in {LANGS.get(lang)}.)"), True
