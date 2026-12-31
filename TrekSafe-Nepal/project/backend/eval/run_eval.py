"""Retrieval test (proposal section 10). Usage: python eval/run_eval.py [lang] [e5|gemini|keyword]
Other languages need eval/questions_<lang>.json, in the same order as the English file."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import core
lang, mode = (sys.argv[1:] + ["en", None][len(sys.argv) - 1:])[:2] if len(sys.argv) < 3 else sys.argv[1:3]
here = os.path.dirname(os.path.abspath(__file__))
load = lambda name: json.load(open(f"{here}/questions_{name}.json", encoding="utf-8"))
en = load("en"); qs = load(lang) if lang != "en" else [q for q, _ in en]
R = core.Retriever(mode); ok = 0
for q, (_, topic) in zip(qs, en):
    hits = R.search(q, 4); hit = any(h["topic"] in (topic, "verified") for h in hits); ok += hit
    print("PASS" if hit else "FAIL", "|", q, "->", [h["topic"] for h in hits])
print(f"{lang} ({R.mode}): {ok}/{len(en)} retrieval hits")
