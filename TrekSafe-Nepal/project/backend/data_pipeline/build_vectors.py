"""Embeds every passage with Gemini and saves data/vectors.json, which the hosted (Vercel) version searches.
Run from backend/ after changing anything in data/:   python data_pipeline/build_vectors.py
Only new or changed passages are sent. The free tier allows 100 passages a minute, so a full rebuild pauses once."""
import base64, json, os, sys, time
from array import array
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import core

texts = {core.chunk_key(c["text"]): c["text"] for c in core.load_chunks()}
saved = json.load(open(core.VECTORS, encoding="utf-8")) if os.path.exists(core.VECTORS) else {}
vectors = {k: v for k, v in saved.get("vectors", {}).items() if k in texts} if saved.get("model") == core.EMBED_MODEL else {}
todo = [k for k in texts if k not in vectors]
print(len(vectors), "up to date,", len(todo), "to embed")
while todo:
    batch = todo[:20]
    try: found = core.embed([texts[k] for k in batch], "RETRIEVAL_DOCUMENT")
    except RuntimeError as e:
        if not str(e).startswith("429"): raise
        print("Rate limit reached, waiting 60 seconds", flush=True); time.sleep(60); continue
    for k, v in zip(batch, found):
        vectors[k] = base64.b64encode(array("b", [max(-127, min(127, round(x * 700))) for x in v]).tobytes()).decode()
    todo = todo[len(batch):]
    with open(core.VECTORS, "w", encoding="utf-8") as f: json.dump(dict(model=core.EMBED_MODEL, dim=core.EMBED_DIM, vectors=vectors), f)
    print(len(vectors), "of", len(texts), flush=True)
