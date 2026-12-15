# TrekSafe Nepal - Data Engineering (Bhaskar Mehta)

## Status: Version 1
- `data/chunks.jsonl`: 117 chunks, about 40,000 words. Every trek and topic has at least some content.
- Thin treks: Poon Hill (1 chunk), Mardi Himal (2), Langtang (3). Most answers about these will come from "General" chunks.
- Still missing: the WMS 2019 altitude illness guideline PDF (altitude safety currently comes from Wikipedia).
- Known limitation: permit rules and fees differ between sources (for example whether the TIMS card is still required, and whether a guide is mandatory). Costs, seasons and packing come from travel-company websites, not official sources. Do not treat them as official. Always show the safety disclaimer.

## Hand-off to the team
`data/chunks.jsonl` has one JSON object per line with these fields:
chunk_id, text, title, source_name, url, trek, topic, retrieved, word_count.

- Topic labels: route, permits, costs, seasons, altitude_safety, packing
- Trek labels: Poon Hill, Mardi Himal, Langtang, Annapurna, Everest Base Camp, General
- Show `source_name` and `url` under every answer (the citation requirement).
- Chunks are about 400 words with 60 words of overlap, so a chunk may start mid-sentence. This is intended.

`data/kb_report.txt` shows chunk counts per trek and topic.

## How to rebuild
    pip install -r requirements.txt
    python collect.py      # downloads sources in sources.json -> data/raw/
    python build_kb.py     # cleans and chunks -> data/chunks.jsonl + data/kb_report.txt

Check `data/collect_report.txt` after collect.py. Any FAIL line means that source was not downloaded.

## How to add a source
1. Add an entry to `sources.json` with these fields: id, type (wikipedia / web / pdf / manual), url, title, trek, topic, source_name.
2. For a PDF or a site that blocks downloads, save the file in `data/manual/` and use `"type": "manual"` with a `"file"` field.
3. Run collect.py and build_kb.py again.

## To do
1. Add the WMS 2019 PDF to `data/manual/` (file name: wms_acute_altitude_illness_2019.pdf).
2. Add more content for Poon Hill, Mardi Himal and Langtang.
3. Replace blog sources with official pages where possible (NTNC ACAP e-permit, Nepal Tourism Board, TAAN).
4. Spot-check chunks for wrong or outdated fees and safety statements.
5. Credit every source in the final report and follow each site's terms of use.
