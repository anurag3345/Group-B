# TrekSafe Nepal: Multilingual RAG Trek Planner (Group B, Code-IT)
Backend: FastAPI, retrieval with embeddings, Gemini. Frontend: React (Vite) and Tailwind v4. Five interface languages.

Planning aid only. Confirm safety decisions with a licensed guide, and permit fees with NTB or TAAN.

## Run it on your computer
    cd backend
    pip install -r requirements.txt
    cp .env.example .env          # paste your free Gemini key from aistudio.google.com/apikey
    uvicorn app:app --reload --port 8000

    cd ../frontend
    npm install
    npm run dev                   # http://localhost:5173

After this first setup (with the Python packages in `backend/venv`), Windows users can double-click `start.bat`.

The first start downloads the embedding model, which can take a few minutes.

## Pages
| Address | What it does |
|---|---|
| `#/home` | Plan form with a live altitude profile, the five treks, common questions |
| `#/treks` | All treks compared: altitude, shortest safe-to-plan length, cost |
| `#/tools` | Overnight altitude check and packing list |
| `#/planner` | Day-by-day plan, cost, PDF, shareable link, and the chat guide |
| `#/sources` | Every document the guide answers from, the feedback form, and the photo credits |

The site has a light and a dark theme. It starts with the visitor's device setting and remembers their choice. The colours are in `frontend/src/tokens.css`.

## API
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/status` | Whether Gemini is connected, the retriever in use, passage count |
| GET | `/api/treks` | The treks |
| POST | `/api/chat` | Ask a question (15 a minute per visitor) |
| POST | `/api/itinerary` | Day plan, cost and warnings |
| GET | `/api/itinerary.pdf?trek=&days=&budget=&season=&fitness=` | The same plan as a PDF (English) |
| GET | `/api/altitude/{trek}` | Night-by-night altitude check |
| GET | `/api/packing/{trek}?season=` | Packing list |
| GET | `/api/sources` | The source documents |
| POST | `/api/feedback` | Save a rating (5 a minute per visitor) |
| GET | `/api/history` | Recent questions, on your own computer only |

Interactive docs: http://localhost:8000/api/docs

## Put it on Vercel
`vercel.json` holds the build settings, so there is nothing to fill in except these:
1. Import the repository and set **Root Directory** to the folder that contains `vercel.json`.
2. Under Environment Variables add `GEMINI_API_KEY` and `GEMINI_MODEL` (same values as your local `.env`).
3. Deploy, then open `/api/status`. It should show `"retriever": "gemini"`.

What differs from your own computer:
- The local embedding model is too large to host, so questions are matched with Gemini embeddings against `backend/data/vectors.json`. If Gemini is unavailable, a keyword search takes over.
- Vercel has no permanent disk. Questions and plans are not stored and `/api/history` is off. Feedback is kept in Postgres once a database is connected: in Vercel open **Storage**, create a **Neon** database, connect it to the project (this adds `DATABASE_URL`) and redeploy. `/api/status` then shows `"feedback_kept": true`, and the ratings are in the `feedback` table. Without it, feedback is only in the function logs as `FEEDBACK {...}` lines.
- The per-visitor limits are counted separately on each server instance, so they are approximate.

## Change the data
- **Documents:** add a cleaned `.md` file to `backend/data` (first line `# Title`, then text), or add to `chunks.jsonl`. Restart, then run `python data_pipeline/build_vectors.py` from `backend/` and commit `vectors.json`, or the hosted version will not find the new text by meaning. Only new passages are sent to Gemini.
- **Trek facts:** stops, altitudes, costs and permits live in `backend/data/treks.json`. The API and the website both read that file.
- **A new trek** also needs its photos, a credit in `frontend/src/photos.json`, a place in the home page list (`ORDER` in `frontend/src/pages/Home.jsx`), and its names in `backend/core.py` so questions about it are recognised.
- **Photos:** see `frontend/public/photos/README.txt`.
- **Translations:** `frontend/src/i18n/<language>.js`. Every file must have the same keys as `en.js`.

## Tests
    cd backend
    pip install -r requirements-dev.txt
    pytest -q
    python eval/run_eval.py              # does search find the right document? (English)
    python eval/run_eval.py en gemini    # the same, with the hosted search

Browser test of every feature (needs Chrome and the backend `venv`; starts its own copy of the site with a temporary database):

    cd frontend
    npm test                     # npm test -- nochat skips the AI chat, which needs internet
    npm test -- watch            # the same in a visible window (or double-click watch-tests.bat)

For other languages add `eval/questions_<lang>.json` (same order, translated by a fluent speaker) and run `python eval/run_eval.py ja`.

## Dataset
`backend/data/chunks.jsonl` (from Bhaskar's pipeline in `backend/data_pipeline/`) and the verified files `ams.md`, `permits.md`, `conditions.md`. Review: `docs/DATASET_REVIEW.md`. Sources: `docs/SOURCES.md`.
