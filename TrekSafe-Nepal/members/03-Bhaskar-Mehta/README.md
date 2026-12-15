# Bhaskar Mehta - TrekSafe Nepal (Group B, Code-IT)

**Role:** Data collection and cleaning, verified files, trek data (23% share)

This folder holds my part of the TrekSafe Nepal project: the data that the chatbot searches and the trek facts used by the altitude checker.

> **Safety notice.** TrekSafe Nepal is a planning aid only. Permit rules, fees and trail conditions change. Always confirm with the Nepal Tourism Board (NTB), TAAN or a licensed guide.

## Folder structure

```
03-Bhaskar-Mehta/
  README.md                         <- this file
  report/
    TrekSafe-Nepal-Report-Bhaskar-Mehta.pdf   <- my individual report
  screenshots/                      <- test evidence (8 images)
  work/
    data_pipeline/                  <- collect.py, build_kb.py, sources.json, README, requirements
    data/                           <- chunks.jsonl + 6 verified .md files
    DATASET_REVIEW.md               <- review of the dataset
    SOURCES.md                      <- list of knowledge-base sources
```

## What I built

| Item | Description |
|---|---|
| `work/data_pipeline/collect.py` | Downloads text from every source in `sources.json` (Wikipedia/Wikivoyage API, web pages, PDFs, manual files) and writes `collect_report.txt`. |
| `work/data_pipeline/build_kb.py` | Cleans text, splits it into chunks of about 400 words with 60 words of overlap, and writes `chunks.jsonl` and `kb_report.txt`. |
| `work/data/chunks.jsonl` | **111 chunks, 38,235 words**, from 19 sources. Each chunk has `chunk_id`, `text`, `title`, `source_name`, `url`, `trek`, `topic`, `retrieved`, `word_count`. |
| `work/data/*.md` | 6 verified files: `ams.md`, `permits.md`, `conditions.md`, `poon_hill.md`, `mardi_himal.md`, `langtang.md`. |

The app loads the 111 chunks plus the 6 verified files, which gives the **117 passages** shown in the chat header.

## Dataset summary

- **By trek:** General 52, Annapurna 33, Everest Base Camp 20, Langtang 3, Mardi Himal 2, Poon Hill 1.
- **By topic:** route 37, packing 34, costs 12, altitude_safety 12, permits 10, seasons 6.
- All sources were retrieved on 14 December 2026.

## How to rebuild the knowledge base

```bash
cd work/data_pipeline
pip install -r requirements.txt
python collect.py      # downloads sources -> data/raw/ and data/collect_report.txt
python build_kb.py     # cleans and chunks -> data/chunks.jsonl and data/kb_report.txt
```

Check `collect_report.txt` for any `FAIL` line. To add a source, add an entry to `sources.json` (id, type, url, title, trek, topic, source_name). For a PDF or a site that blocks downloads, put the file in `data/manual/` and use `"type": "manual"`.

## Test results (run on the finished app)

| Test | Result |
|---|---|
| `python -m pytest test_app.py -q` | 7 passed (first run 6 passed, 1 failed because `reportlab` was not installed; fixed with `pip install reportlab`) |
| `python eval/run_eval.py` | en: 15/15 retrieval hits |
| Manual chat tests (altitude, ABC permits, EBC cost, beginner trek, Nepali) | See the screenshots and the report (section 8) |

## Known issues and recommended fixes

1. The altitude answer mixes a 300 m and a 500 m rule; add a clarifying line to `ams.md`.
2. The ABC permit answer repeats a blog claim that TIMS is optional; add ABC lines to `permits.md` that lead with the NTB rule.
3. Cost questions return permit fees but no trek cost; add sourced Everest Base Camp daily and total costs.
4. The cost estimator uses a flat NPR 5,000 for permits on every trek; use per-trek totals (belongs in `core.py`).
5. The beginner-trek answer suggests Langtang, which the altitude check flags; add a verified beginner summary.
6. Raw `**` symbols show in chat answers (frontend markdown rendering).
7. Chunk counts differ between documents; the correct numbers are 111 chunks and 117 passages in total.

## Limitations

- Costs, seasons and packing come from company websites, not official sources.
- Poon Hill, Mardi Himal and Langtang have only a few web chunks; the verified files fill the gap.
- The WMS 2019 PDF is still missing from `data/manual/`.
- No live trail or weather data.
- Wikipedia and Wikivoyage text is CC BY-SA and must be credited.
