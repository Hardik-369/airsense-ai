from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import logging

from data_fetcher import INDIAN_CITIES, get_current_air_quality, get_all_current_data
from analytics import analyze_trend
from gemini_client import ask_gemini, generate_action_plan

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AirSense AI",
    description="Air quality decision intelligence platform for Indian cities",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/cities")
async def list_cities():
    return INDIAN_CITIES

@app.get("/api/current")
async def current_quality(city: str = Query(..., description="City name")):
    data = await get_current_air_quality(city)
    return data

@app.get("/api/trend")
async def trend(city: str = Query(...), days: int = Query(7, ge=1, le=30)):
    current = await get_current_air_quality(city)
    result = await analyze_trend(city, current, days)
    return result

class AskRequest(BaseModel):
    question: str = Field(..., min_length=1)
    city: Optional[str] = None

@app.post("/api/ask")
async def ask(req: AskRequest):
    city_name = req.city

    # If city not provided, try to infer or get all cities data
    if city_name:
        cities_list = [city_name]
    else:
        cities_list = [c["name"] for c in INDIAN_CITIES]

    grounded_data = {}
    for c in cities_list:
        current = await get_current_air_quality(c)
        trend_data = await analyze_trend(c, current, 7)
        grounded_data[c] = {
            "current": current,
            "trend": trend_data,
        }

    result = await ask_gemini(grounded_data, req.question)

    return {
        "answer": result["answer"],
        "recommendation": result["recommendation"],
        "grounded_data": grounded_data,
        "cities_referenced": cities_list,
    }

class ActionPlanRequest(BaseModel):
    city: str
    issue: Optional[str] = None

@app.post("/api/action-plan")
async def action_plan(req: ActionPlanRequest):
    current = await get_current_air_quality(req.city)
    trend_data = await analyze_trend(req.city, current, 7)

    issue_text = req.issue or f"Air quality anomaly in {req.city}: AQI is {current['aqi']} ({current['category']})."
    data_for_gemini = {
        "city": req.city,
        "current_aqi": current["aqi"],
        "category": current["category"],
        "pollutants": current["pollutants"],
        "dominant_pollutant": current["dominant_pollutant"],
        "trend": trend_data["trend_summary"],
        "issue": issue_text,
    }

    plan = await generate_action_plan(data_for_gemini)
    return {
        "city": req.city,
        "official_action_plan": plan["official_action_plan"],
        "citizen_advisory": plan["citizen_advisory"],
    }

@app.get("/health")
async def health():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
