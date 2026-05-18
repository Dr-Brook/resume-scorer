# AI Resume Scorer

Upload your resume and get an AI-powered score across 7 categories with actionable improvement suggestions.

## Features

- **Resume Upload** — PDF, DOCX, TXT, or paste text directly
- **AI Scoring** — 7 categories scored 0-100:
  - Impact & Results
  - Skills Match
  - Formatting & Readability
  - Experience Relevance
  - Education & Certs
  - Keywords (ATS optimization)
  - Overall Score (weighted composite)
- **Improvement Suggestions** — specific actionable tips per category
- **Score Dashboard** — visual gauges, color-coded (red/yellow/green)
- **History** — past resumes/scores saved in localStorage
- **Export Report** — download as markdown

## Tech Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- Local Ollama (GLM-5.1:cloud model)
- No backend — pure client-side

## Getting Started

### Prerequisites

- Node.js 22+
- Ollama running locally with `glm-5.1:cloud` model pulled

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens at http://localhost:3001

### Production Build

```bash
npm run build
npm run preview
```

### Docker

```bash
docker compose up --build
```

Serves on port 3001.

## Port

**3001** (not 3000 — that's reserved for dev-tools)

## How It Works

1. Upload or paste your resume
2. Text is extracted client-side (pdfjs-dist for PDF, mammoth for DOCX)
3. Resume text is sent to local Ollama instance for scoring
4. AI returns structured JSON with category scores and suggestions
5. Results are displayed with visual gauges and saved to history

## License

MIT