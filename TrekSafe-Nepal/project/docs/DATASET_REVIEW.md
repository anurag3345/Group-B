# Dataset review (treksafe_data_v1) - verdict: GOOD for an intern prototype
Strengths: 110 chunks / ~38k words, clean metadata (title, source_name, url, trek, topic, retrieved), no duplicates, every topic covered, reproducible pipeline (collect.py, build_kb.py, sources.json).
Issues: (1) Poon Hill 1, Mardi Himal 2, Langtang 3 chunks only; 51 chunks are "General". (2) WMS 2019 PDF missing - altitude comes from Wikipedia (we added a verified WMS/CDC summary file as a fix). (3) Costs, seasons, packing come from company blogs, not official. (4) Sources disagree on TIMS and guides - the prompt tells the LLM to say so. (5) README says 117 chunks; real count is 110. (6) ~3 chunks contain page boilerplate. (7) collect.py REI source timed out.
Fixes done in code: chunks.jsonl loaded with metadata, answers cite title + link, trek-aware re-ranking, verified files (ams, permits, conditions) ranked first.
Fixes for you: add WMS PDF to data_pipeline/data/manual and rerun the pipeline; add 2-3 more Poon Hill/Mardi/Langtang pages to sources.json; fix README count.

## Update (strengthened)
Added verified guides for Poon Hill, Mardi Himal and Langtang (2026 itineraries compared, altitude conflicts noted), WMS risk groups, boilerplate sentences removed, loader supports URL/TREK/TOPIC headers in .md files. README chunk count is now 110 in the dataset plus 6 verified files.
