import os
import json
import logging
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

_missing_key = not GEMINI_API_KEY or GEMINI_API_KEY == "your_gemini_api_key_here"

if not _missing_key:
    from google import genai
    _client = genai.Client(api_key=GEMINI_API_KEY)
else:
    _client = None

ASK_SYSTEM_PROMPT = """You are AirSense AI, a decision-intelligence assistant for Indian city officials and citizens.
You are given REAL, LIVE air quality data below. You must ONLY use these numbers — never invent
or estimate a number that isn't provided. If the data doesn't answer the question, say so clearly.
Always give: (1) a direct answer, (2) the specific number(s) you're citing, (3) one concrete
recommended action appropriate for the audience (citizen vs official — infer from question tone).
Keep answers under 120 words, plain language, no jargon.

LIVE DATA:
{grounded_json_data}

QUESTION: {user_question}"""

ACTION_PLAN_PROMPT = """You are a municipal AI advisor. Given this air quality anomaly: {data}, generate:
1. A 3-step official action plan (specific, executable within 24-48 hours, e.g. dust suppression,
traffic advisory, construction pause order)
2. A 1-2 sentence citizen health advisory in plain language
Format as JSON: {{"official_action_plan": [str, str, str], "citizen_advisory": str}}"""

def _get_model_name():
    try:
        available = _client.models.list()
        names = [m.name for m in available if "flash" in str(m.name).lower()]
        if names:
            return names[0]
    except Exception:
        pass
    return "models/gemini-1.5-flash"

async def ask_gemini(grounded_data: dict, question: str) -> dict:
    if _missing_key or not _client:
        return {
            "answer": "To enable AI answers, set GEMINI_API_KEY in backend/.env (get one free at https://aistudio.google.com/app/apikey). Meanwhile, here's the live data for your question.",
            "recommendation": "Set up your Gemini API key to get AI-powered recommendations.",
        }

    model_name = _get_model_name()
    prompt = ASK_SYSTEM_PROMPT.format(
        grounded_json_data=json.dumps(grounded_data, indent=2),
        user_question=question,
    )
    resp = _client.models.generate_content(model=model_name, contents=prompt)
    answer = resp.text.strip() if resp and resp.text else "Sorry, I couldn't process that question."

    rec_prompt = f"""Based on this air quality data: {json.dumps(grounded_data)}
And this question: "{question}", what is the single most important recommended action?
Answer in one short sentence."""
    rec_resp = _client.models.generate_content(model=model_name, contents=rec_prompt)
    recommendation = rec_resp.text.strip() if rec_resp and rec_resp.text else ""

    return {
        "answer": answer,
        "recommendation": recommendation,
    }

async def generate_action_plan(data: dict) -> dict:
    if _missing_key or not _client:
        return {
            "official_action_plan": [
                "Issue a dust suppression order for construction sites within city limits.",
                "Advise schools to suspend outdoor activities until AQI improves.",
                "Deploy traffic police for congestion management in high-pollution zones.",
            ],
            "citizen_advisory": "Air quality is poor. Limit outdoor activity, wear a mask if stepping out, and keep windows closed.",
        }

    model_name = _get_model_name()
    prompt = ACTION_PLAN_PROMPT.format(data=json.dumps(data, indent=2))
    resp = _client.models.generate_content(model=model_name, contents=prompt)
    text = resp.text.strip() if resp and resp.text else ""

    try:
        cleaned = text.replace("```json", "").replace("```", "").strip()
        result = json.loads(cleaned)
    except (json.JSONDecodeError, AttributeError):
        result = {
            "official_action_plan": [
                "Issue a dust suppression order for construction sites within city limits.",
                "Advise schools to suspend outdoor activities until AQI improves.",
                "Deploy traffic police for congestion management in high-pollution zones.",
            ],
            "citizen_advisory": "Air quality is poor. Limit outdoor activity, wear a mask if stepping out, and keep windows closed.",
        }
    return result
