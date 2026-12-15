\# Sankalpa Parajuli: RAG pipeline, Gemini chat, integration, final demo



Group B, TrekSafe Nepal. Role share: 30%.



\## My part

\- \*\*RAG pipeline:\*\* multilingual embeddings (`intfloat/multilingual-e5-small`) with ChromaDB. It returns the top 4 passages, with trek-aware re-ranking and verified files ranked first.

\- \*\*Gemini chat:\*\* Gemini Flash with a system prompt, the last 6 messages and the retrieved passages. It handles greetings and general questions, trek questions answered with source links, and off-topic redirects. If one Gemini model is overloaded, it tries the next one.

\- \*\*Integration:\*\* I combined the team's frontend, data and backend work into `project/` and kept the app running.

\- \*\*Final demo.\*\*



\## Where my code lives

\- \*\*Master version (the one that runs):\*\* `project/backend/core.py`, `project/backend/app.py`, `project/backend/eval/`

\- \*\*`work/` folder:\*\* a snapshot copy of these files, taken on 15 Dec 2026.

&#x20; - `work/core.py`: RAG retriever, Gemini chat, altitude and itinerary logic

&#x20; - `work/app.py`: API endpoints (the whole file; my part is `/api/chat`)

&#x20; - `work/eval/`: retrieval test questions and runner

\- If `work/` and `project/` ever differ, `project/` is the correct version.



\## Folders

\- `work/`: copy of my code

\- `screenshots/`: proof my parts work

\- `report/`: my section of the final report



\## How to run and test my part

Setup steps are in the main `README.md`. After the backend is running:

\- Check the AI is connected: http://localhost:8000/api/status (look for `"ai": true`)

\- Run the retrieval evaluation: `python eval/run\_eval.py`

