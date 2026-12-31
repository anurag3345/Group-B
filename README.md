# TrekSafe Nepal

**A multilingual, source-cited trek planner and safety guide for Nepal.**
Group B project, Code-IT. Prototype built as an internship project.

TrekSafe Nepal helps first-time trekkers plan five popular Nepal treks in their own language (English, नेपाली, 日本語, 中文, 한국어). It answers questions from verified documents with source links, checks every day of a route against the altitude-sickness (AMS) rule, estimates cost against a budget, and produces a PDF itinerary.

> **Safety notice.** This is a planning aid only. Answers are AI-generated from collected documents and may be incomplete or out of date. Permit rules and fees change, and trail conditions can change quickly. Always confirm safety and permit decisions with the Nepal Tourism Board (NTB), TAAN, or a licensed trekking guide.

---

## Features

| Feature | What it does |
|---|---|
| **Hybrid AI chat** | Friendly conversation for greetings and general questions. Trek questions are answered from retrieved documents, with source links. Off-topic questions get a polite redirect. |
| **RAG search** | Finds the most relevant passages with multilingual embeddings, so a question in Japanese can match English documents. |
| **Altitude safety check** | Flags any day above 3,000 m where the sleeping altitude rises more than 500 m (WMS guideline), with an altitude profile chart. |
| **Itinerary generator** | Plan by trek, days, budget, season and fitness, there and back within the days given. Gives a cost estimate, rest nights and warnings. The link can be shared. |
| **PDF itinerary** | Day-by-day plan, AMS warnings and packing list. |
| **Packing list** | Built from the trek and the season. |
| **5 languages** | Whole interface and chat answers in English, Nepali, Japanese, Chinese and Korean. |
| **Feedback form** | Star rating and comment, saved in SQLite on your own computer and in Postgres (Neon) online. |

**Treks covered:** Poon Hill, Mardi Himal, Langtang Valley, Annapurna Base Camp, Everest Base Camp.

---

## How it works

```
User question
   |
   v
Retriever (multilingual-e5-small + ChromaDB locally, Gemini embeddings when hosted)
   |  top 4 passages (trek-aware re-ranking; verified files ranked first)
   v
Gemini (Flash) with system prompt + last 6 messages + passages
   |
   +--> greeting / general question  -> natural reply, no sources
   +--> trek question                -> answer from passages + source links
   +--> unrelated topic              -> polite redirect to trekking
```

- **No API key or Gemini unavailable:** the app still answers greetings and returns the most relevant document sentences (English). `/api/status` shows the reason Gemini is offline.
- **Model overloaded:** the backend automatically tries the next Gemini Flash model.
- **Trek facts** (stops, altitudes, costs) live in `backend/data/treks.json`, read by both the API and the website. SQLite stores questions, plans and feedback. **Documents** are loaded from `backend/data` at startup and searched in memory.

---

## Tech stack

- **Backend:** Python, FastAPI, SQLite, ChromaDB, sentence-transformers (`intfloat/multilingual-e5-small`), ReportLab (PDF), pytest
- **AI:** Google Gemini Flash (via the Gemini API)
- **Frontend:** React 18, Vite, Tailwind CSS v4
- **Photos:** openly licensed files stored in the project, credited on the Sources page
- **Hosting:** ready for Vercel (static site plus one Python function)

---

## Repository structure

```
Group-B/
  .gitignore
  TrekSafe-Nepal/
    README.md                 <- this file
    TASKS.md                  <- who does what
    project/                  <- the working app
      backend/
        app.py                API endpoints
        core.py               RAG, Gemini chat, altitude and itinerary logic
        db.py                 SQLite database
        data/                 knowledge base (chunks.jsonl + verified .md files)
        data_pipeline/        data collection and cleaning scripts
        eval/                 retrieval test questions and runner
        test_app.py           automated tests
        requirements.txt      (requirements-dev.txt adds the test tools)
        .env.example
      frontend/
        src/                  React pages, translations, styles
        public/photos/        trek photos
      docs/                   user guide, dataset review, source list
    members/                  one folder per member (work, report, screenshots)
```

---

## Setup and run

Requirements: **Python 3.10+**, **Node.js 18+**, Git. A free Gemini API key from https://aistudio.google.com/apikey.

### 1. Backend

```bash
cd TrekSafe-Nepal/project/backend
python -m venv venv
venv\Scripts\activate          # Windows (Command Prompt)
# source venv/Scripts/activate # Windows (Git Bash)
pip install -r requirements.txt
```

Create the key file:

```bash
copy .env.example .env         # Windows (Command Prompt)
# cp .env.example .env         # Git Bash
```

Open `.env` and set:

```
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3.8-flash
```

No quotes and no spaces around `=`. Start the API:

```bash
uvicorn app:app --reload --port 8000
```

Wait for "Application startup complete". The first start downloads the embedding model, which can take a few minutes. After you edit `.env`, restart the backend.

Check that the AI is connected: open http://localhost:8000/api/status and look for `"ai": true`.

### 2. Frontend (second terminal)

```bash
cd TrekSafe-Nepal/project/frontend
npm install
npm run dev
```

Open http://localhost:5173.

### 3. Tests

```bash
cd TrekSafe-Nepal/project/backend
pip install -r requirements-dev.txt
python -m pytest -q
python eval/run_eval.py
```

---

## Using the app

The site has five pages: **Home**, **Treks**, **Safety tools**, **Planner** and **Sources**.

1. On **Home**, choose a trek, days, budget, season and fitness, then press *Generate plan*.
2. In the **Planner**, check the altitude profile and the cost, ask the guide questions, copy the link or download the PDF.
3. Use **Safety tools** for the overnight altitude check, what to do if you feel unwell, and permits by trek. The packing list is in the **Planner**.
4. **Sources** lists every document the guide answers from, with the feedback form.
5. Switch language any time from the header.

---

## Deploying to Vercel

Import the repository, set **Root Directory** to the folder that contains `vercel.json`, and add `GEMINI_API_KEY` and `GEMINI_MODEL` as environment variables. The app's own README lists what behaves differently when hosted.

---

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/status` | Is Gemini connected, which model, how many passages |
| GET | `/api/treks` | The 5 treks |
| POST | `/api/chat` | Chat (question, language, history) |
| POST | `/api/itinerary` | Cost estimate and day plan (saved to database) |
| GET | `/api/altitude/{trek}` | Day-by-day altitude check |
| GET | `/api/packing/{trek}?season=` | Packing list |
| GET | `/api/itinerary.pdf?trek=&days=&budget=&season=&fitness=` | PDF itinerary |
| GET | `/api/sources` | The source documents |
| POST | `/api/feedback` | Save a rating |
| GET | `/api/history` | Recent chat history (own computer only) |

Interactive docs: http://localhost:8000/api/docs

---

## Data and sources

- **Dataset:** 111 cleaned passages (`backend/data/chunks.jsonl`) from public web sources, each with title, source URL, trek and topic, plus verified summaries for altitude safety, permits and trail conditions.
- **Key sources:** Wilderness Medical Society altitude guidelines (via CDC Yellow Book and AAFP), Nepal Tourism Board TIMS page, TAAN and news updates on the August 2026 Langtang flood, Wikipedia/Wikivoyage and trekking agency guides.
- The full list is in `project/docs/SOURCES.md`. The dataset review is in `project/docs/DATASET_REVIEW.md`.

---

## Known limitations

- Costs, seasons and packing come from company blogs, not official sources. Treat them as planning figures.
- Sources disagree on some permit details (for example TIMS and whether a guide is required on a given route). The chatbot says so and points to NTB or TAAN.
- No live trail conditions or weather.
- Camp altitudes differ by 100 to 400 m between sources (for example Mardi Himal), so altitudes are approximate.
- Nepali answers are expected to be the weakest of the five languages. Translations should be checked by fluent speakers.
- The PDF is English only.
- Only 5 treks are included. The app's own README explains how to add one.

---

## Team

| Member | Role | Share |
|---|---|---|
| **Sankalpa Parajuli** | RAG pipeline, Gemini chat, integration, final demo | 30% |
| **Saroj Thapa** | Frontend pages, design, animations, photos | 23% |
| **Bhaskar Mehta** | Data collection and cleaning, verified files, trek data | 23% |
| **Santosh Khadka** | Backend features, database, tests, 5-language testing | 24% |

Everyone writes their own section of the final report in their `members/<name>/report` folder.

---

## Team workflow

- Work only inside your own folder in `members/`. Only Sankalpa changes `project/`.
- Before every push: `git pull --rebase`
- Then: `git add .`, `git commit -m "name: what you did"`, `git push`
- **Never commit `.env` or API keys.** The repository is public. If a key is ever uploaded, delete it at https://aistudio.google.com/apikey and create a new one.

---

## Photos and credits

The photos come from Wikimedia Commons under open licences. Photographers and licences are listed in `project/frontend/src/photos.json` and credited on the Sources page. To use your own, follow `project/frontend/public/photos/README.txt`.

---

## Future work

- Replace agency-based permit and cost data with official NTB and TAAN text.
- Add the WMS guideline PDF and more Poon Hill, Mardi Himal and Langtang sources.
- Live trail status and weather.
- Native-speaker review of Nepali, Japanese, Chinese and Korean text.
- More treks (Gokyo, Manaslu, Annapurna Circuit) and a multilingual PDF.
