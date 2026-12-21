# BriefReady

Evidence-first project brief generator. Paste a vague client request and get confirmed requirements, unclear wording, missing decisions, ambiguous terms, client questions, a deliverables checklist and an editable project brief.

> Core principle: if the client has not confirmed it, the system should not assume it.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Build / deploy

```bash
npm run build      # output in dist/
npm run preview
```

`dist/` can be dropped onto Netlify, Vercel or any static host.

## Demo analysis vs backend

With no backend URL set, the app uses a **clearly labelled demo analysis** (`src/lib/analyzer.js`). It is rule-based, runs in the browser, uses no AI model and shows no accuracy figures. Anything not literally present in the client's text is never listed as confirmed.

To connect the FastAPI service, open **Settings** and enter its base URL. The frontend calls:

- `POST {baseUrl}/api/analyze` with `{ "request": "<text>" }`
- `GET {baseUrl}/health`

The response must match the shape documented at the top of `src/lib/api.js`. If the backend is unreachable, the app falls back to the demo analysis and says so.

## Structure

```
src/
  App.jsx                 state, navigation, history, toasts
  styles.css
  lib/analyzer.js         demo analysis (evidence-first rules)
  lib/api.js              REST client + response contract
  lib/exporter.js         markdown, copy, download
  lib/briefSchema.js      brief sections + sample requests
  components/             Sidebar, Results, BriefEditor, SectionCard, Toasts ...
  views/                  Overview, NewAnalysis, History, RequirementsView, SettingsView
```

## Features

- Evidence-first: every confirmed requirement shows its source sentence with the matched phrase highlighted.
- Missing decisions ranked High / Medium / Low with a reason.
- Ambiguity detection (modern, user-friendly, fast, secure, simple, ASAP and more).
- Editable client questions, deliverables checklist and brief.
- Copy brief, download `.md`, Print / save as PDF.
- Briefs saved in the browser (localStorage), with a Previous Briefs list and a cross-brief Requirements view.
