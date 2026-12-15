"""Retrieval test (proposal section 10). Usage: python eval/run_eval.py [lang]  (needs eval/questions_<lang>.json, same order as English)."""
import sys, json, os; sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
import core
lang = sys.argv[1] if len(sys.argv) > 1 else "en"; here = os.path.dirname(__file__)
en = json.load(open(f"{here}/questions_en.json")); qs = json.load(open(f"{here}/questions_{lang}.json")) if lang != "en" else [q for q, _ in en]
R = core.Retriever(); ok = 0
for q, (_, topic) in zip(qs, en):
    hits = R.search(q, 4); hit = any(h["topic"] in (topic, "verified") for h in hits); ok += hit
    print("PASS" if hit else "FAIL", "|", q, "->", [h["topic"] for h in hits])
print(f"{lang}: {ok}/{len(en)} retrieval hits")
