# AirSense AI — Conversational Air Quality Decision Intelligence Platform

Live air quality decision intelligence for Indian cities. Built for the "AI for Better Living and Smarter Communities" hackathon.

## Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- npm

### Backend

```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and fill in your API keys:

```bash
cp .env.example .env
```

| Key | Required | Get it at |
|-----|----------|-----------|
| `WAQI_TOKEN` | Recommended | https://aqicn.org/data-platform/token/ (free) |
| `GEMINI_API_KEY` | Yes | https://aistudio.google.com/app/apikey (free) |

> **Note:** If `WAQI_TOKEN` is not set or is the placeholder, the app falls back to OpenAQ API (no key required).

Run the backend:

```bash
uvicorn main:app --reload --port 8000
```

Backend runs at http://localhost:8000. FastAPI docs at http://localhost:8000/docs.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:3000.

## Usage

1. Ensure backend is running on port 8000
2. Open frontend at http://localhost:3000
3. Select a city from the pill buttons to view live AQI
4. Ask natural-language questions in the chat panel
5. If an anomaly is detected, click "Generate Plan" for a municipal action plan

### Demo Questions to Try
- "Is it safe for kids to play outside in Delhi today?"
- "Which tracked city has the worst air quality right now?"
- "Should schools in Delhi restrict outdoor activity?"

## Architecture

```
frontend/  (Next.js 14 + Tailwind CSS + recharts)
    └── pages, components calling backend API
backend/   (FastAPI + Gemini + WAQI/OpenAQ)
    ├── main.py          — FastAPI app with all endpoints
    ├── data_fetcher.py  — WAQI/OpenAQ client + 5-min TTL cache
    ├── analytics.py     — Trend/anomaly detection + 7-day projection
    ├── gemini_client.py — Gemini API wrapper with grounded prompting
    └── requirements.txt
```

## Production Roadmap
- **BigQuery** — historical trend warehousing
- **Vertex AI** — city-wide forecasting models
- **Looker** — dashboards for municipal operations teams

## Tech Stack
- Backend: Python 3.11 + FastAPI + uvicorn
- Frontend: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Charts: recharts
- LLM: Google Gemini (gemini-1.5-flash)
- Data: WAQI API (live CPCB data), fallback to OpenAQ
- Caching: In-memory with 5-minute TTL
