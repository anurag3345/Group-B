"""Step 2 - Clean, chunk and package the knowledge base.

Usage:  python build_kb.py
Input:  data/raw/*.json
Output: data/chunks.jsonl     <- hand this to Sankalpa (one JSON object per line)
        data/kb_report.txt    <- coverage check (which treks/topics are thin or missing)
"""
import json, re, pathlib, collections

ROOT = pathlib.Path(__file__).parent
RAW = ROOT / "data" / "raw"
CHUNK_WORDS = 400      # target size (proposal: 300-500 words)
MIN_WORDS = 80         # drop tiny leftover chunks
OVERLAP_WORDS = 60     # words repeated between neighbouring chunks

REQUIRED_TREKS = ["Poon Hill", "Mardi Himal", "Langtang", "Annapurna", "Everest Base Camp"]
REQUIRED_TOPICS = ["route", "permits", "costs", "seasons", "altitude_safety", "packing"]


def clean(text):
    text = text.replace("\u00a0", " ")
    text = re.sub(r"\[\d+\]|\[citation needed\]|\[edit\]", "", text)      # wiki footnotes
    text = re.sub(r"^=+\s*(.*?)\s*=+$", r"\1", text, flags=re.M)         # == Heading ==  ->  Heading
    text = re.sub(r"[ \t]+", " ", text)
    seen, paras = set(), []
    for p in re.split(r"\n\s*\n|\n", text):
        p = p.strip()
        if len(p.split()) < 4:                  # menu items, stray labels
            continue
        key = p.lower()
        if key in seen:                         # exact duplicate paragraph
            continue
        seen.add(key)
        paras.append(p)
    return paras


def chunk_paragraphs(paras):
    """Pack whole paragraphs into ~CHUNK_WORDS chunks; long paragraphs are split by words."""
    units = []
    for p in paras:
        w = p.split()
        if len(w) <= CHUNK_WORDS:
            units.append(p)
        else:
            step = CHUNK_WORDS - OVERLAP_WORDS
            units += [" ".join(w[i:i + CHUNK_WORDS]) for i in range(0, len(w), step)]
    chunks, cur = [], []
    for u in units:
        if cur and sum(len(x.split()) for x in cur) + len(u.split()) > CHUNK_WORDS:
            chunks.append(" ".join(cur))
            tail = " ".join(" ".join(cur).split()[-OVERLAP_WORDS:])   # carry overlap forward
            cur = [tail]
        cur.append(u)
    if cur:
        chunks.append(" ".join(cur))
    return [c for c in chunks if len(c.split()) >= MIN_WORDS]


def main():
    out, coverage = [], collections.Counter()
    for f in sorted(RAW.glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        for i, c in enumerate(chunk_paragraphs(clean(d["text"]))):
            out.append({
                "chunk_id": f"{d['id']}_{i:03d}",
                "text": c,
                "title": d["title"], "source_name": d["source_name"], "url": d["url"],
                "trek": d["trek"], "topic": d["topic"], "retrieved": d["retrieved"],
                "word_count": len(c.split()),
            })
            coverage[(d["trek"], d["topic"])] += 1
    with open(ROOT / "data" / "chunks.jsonl", "w", encoding="utf-8") as fh:
        for row in out:
            fh.write(json.dumps(row, ensure_ascii=False) + "\n")

    lines = [f"Total chunks: {len(out)}",
             f"Total words : {sum(r['word_count'] for r in out)}", "", "Chunks per trek:"]
    per_trek = collections.Counter(r["trek"] for r in out)
    per_topic = collections.Counter(r["topic"] for r in out)
    lines += [f"  {t:<20} {per_trek.get(t, 0)}" for t in REQUIRED_TREKS + ["General"]]
    lines += ["", "Chunks per topic:"] + [f"  {t:<20} {per_topic.get(t, 0)}" for t in REQUIRED_TOPICS]
    lines += ["", "GAPS TO FIX (no chunks at all):"]
    gaps = [f"  trek: {t}" for t in REQUIRED_TREKS if per_trek.get(t, 0) == 0]
    gaps += [f"  topic: {t}" for t in REQUIRED_TOPICS if per_topic.get(t, 0) == 0]
    lines += gaps or ["  none"]
    report = "\n".join(lines)
    (ROOT / "data" / "kb_report.txt").write_text(report, encoding="utf-8")
    print(report)


if __name__ == "__main__":
    main()
