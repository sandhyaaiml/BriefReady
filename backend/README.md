# BriefReady backend (FastAPI + Pydantic + Gemini)

## Run locally (Windows)

```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env      (then open .env and paste your GEMINI_API_KEY)
uvicorn main:app --reload --port 8000
```

Check http://localhost:8000/health and http://localhost:8000/docs

Then in the frontend: Settings -> Backend base URL -> `http://localhost:8000` -> Save.

## Endpoints

- `GET /health`
- `POST /api/analyze` with `{ "request": "<client text>" }`

## Evidence-first guard

Gemini's answer is never trusted blindly. `build_output()` in `main.py`:

- keeps an item as **confirmed** only if its `evidence` is a verbatim fragment of the client's text; otherwise it is moved to **unclear**
- drops ambiguous terms that do not appear in the text
- marks a deliverable "confirmed" only if it is tied to a verified confirmed item
- replaces empty brief sections with "To Be Confirmed"

## Deploy on Render (free)

1. Push the repo to GitHub.
2. Render -> New -> Web Service -> pick the repo.
3. Root Directory: `backend`
4. Build Command: `pip install -r requirements.txt`
5. Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Environment variables: `GEMINI_API_KEY`, `ALLOWED_ORIGINS` (your Netlify URL)
7. Copy the `https://....onrender.com` URL, set it as `VITE_API_URL` in Netlify (Site settings -> Environment variables), then rebuild the frontend.

Free Render services sleep when idle, so the first request can take about 30-60 seconds. The frontend falls back to the demo analysis if the backend is unreachable.
