import os
import time
import random
import httpx
from datetime import datetime, timezone
from dotenv import load_dotenv

load_dotenv()

INDIAN_CITIES = [
    {"name": "Delhi", "lat": 28.6139, "lon": 77.2090, "waqi_station": "Delhi"},
    {"name": "Mumbai", "lat": 19.0760, "lon": 72.8777, "waqi_station": "Mumbai"},
    {"name": "Bengaluru", "lat": 12.9716, "lon": 77.5946, "waqi_station": "Bengaluru"},
    {"name": "Pune", "lat": 18.5204, "lon": 73.8567, "waqi_station": "Pune"},
    {"name": "Kolkata", "lat": 22.5726, "lon": 88.3639, "waqi_station": "Kolkata"},
    {"name": "Chennai", "lat": 13.0827, "lon": 80.2707, "waqi_station": "Chennai"},
    {"name": "Hyderabad", "lat": 17.3850, "lon": 78.4867, "waqi_station": "Hyderabad"},
    {"name": "Ahmedabad", "lat": 23.0225, "lon": 72.5714, "waqi_station": "Ahmedabad"},
    {"name": "Satara", "lat": 17.6805, "lon": 73.9961, "waqi_station": "Satara"},
    {"name": "Lucknow", "lat": 26.8467, "lon": 80.9462, "waqi_station": "Lucknow"},
]

CPCB_CATEGORIES = [
    {"range": (0, 50), "name": "Good", "color": "green"},
    {"range": (51, 100), "name": "Satisfactory", "color": "lime"},
    {"range": (101, 200), "name": "Moderate", "color": "yellow"},
    {"range": (201, 300), "name": "Poor", "color": "orange"},
    {"range": (301, 400), "name": "Very Poor", "color": "red"},
    {"range": (401, 500), "name": "Severe", "color": "maroon"},
]

WAQI_TOKEN = os.getenv("WAQI_TOKEN", "")
USE_OPENAQ = not WAQI_TOKEN or WAQI_TOKEN == "your_waqi_token_here"

TYPICAL_AQI_RANGES = {
    "Delhi": (180, 400), "Mumbai": (80, 200), "Bengaluru": (40, 120),
    "Pune": (50, 140), "Kolkata": (100, 250), "Chennai": (40, 120),
    "Hyderabad": (60, 150), "Ahmedabad": (80, 200), "Satara": (30, 90),
    "Lucknow": (120, 280),
}

class TTLCache:
    def __init__(self, ttl_seconds=300):
        self.cache = {}
        self.ttl = ttl_seconds

    def get(self, key):
        if key in self.cache:
            entry = self.cache[key]
            if time.time() - entry["timestamp"] < self.ttl:
                return entry["data"]
        return None

    def set(self, key, data):
        self.cache[key] = {"data": data, "timestamp": time.time()}

_cache = TTLCache()

def get_aqi_category(aqi):
    for cat in CPCB_CATEGORIES:
        lo, hi = cat["range"]
        if lo <= aqi <= hi:
            return cat["name"], cat["color"]
    return "Severe", "maroon"

def get_typical_aqi(city_name):
    r = TYPICAL_AQI_RANGES.get(city_name, (50, 200))
    return random.randint(r[0], r[1])

async def fetch_from_waqi(city_name):
    url = f"https://api.waqi.info/feed/{city_name}/?token={WAQI_TOKEN}"
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(url)
        if resp.status_code != 200:
            return None
        data = resp.json()
        if data.get("status") != "ok":
            return None
        return data["data"]

async def fetch_from_openaq(city_name):
    """
    OpenAQ v2 API — no API key required for limited public access.
    Uses the /v2/latest endpoint filtered by city name and country code IN.
    """
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(
                "https://api.openaq.org/v2/latest",
                params={"city": city_name, "country": "IN", "limit": 3},
            )
            if resp.status_code != 200:
                return None
            data = resp.json()
            results = data.get("results", [])
            if not results:
                return None
            measurements = results[0].get("measurements", [])
            if not measurements:
                return None
            pollutants = {}
            for m in measurements:
                param = m.get("parameter", "").lower()
                val = m.get("value")
                if param and val is not None:
                    param_key = param.replace("pm2.5", "pm25").replace("pm1", "").replace("pm4", "").replace("pm10", "pm10").replace("no2", "no2").replace("so2", "so2").replace("co", "co").replace("o3", "o3")
                    if param_key in ["pm25", "pm10", "no2", "so2", "co", "o3"]:
                        pollutants[param_key] = round(val, 1)
            if not pollutants:
                return None
            return {
                "pollutants": pollutants,
                "station_name": results[0].get("location", f"{city_name} station"),
                "timestamp": results[0].get("lastUpdated", datetime.now(timezone.utc).isoformat()),
            }
    except Exception:
        return None

def compute_aqi_from_pm25(pm25):
    """Compute approximate AQI from PM2.5 using EPA/CPCB breakpoints."""
    if pm25 is None:
        return None
    breakpoints = [
        (0, 30, 0, 50), (31, 60, 51, 100), (61, 90, 101, 200),
        (91, 120, 201, 300), (121, 250, 301, 400), (251, 500, 401, 500),
    ]
    for lo, hi, aqi_lo, aqi_hi in breakpoints:
        if lo <= pm25 <= hi:
            return round(((aqi_hi - aqi_lo) / (hi - lo)) * (pm25 - lo) + aqi_lo)
    if pm25 > 500:
        return 500
    if pm25 < 0:
        return 0
    return round(pm25 * 2)

def parse_waqi_response(data):
    iaqi = data.get("iaqi", {})
    pollutants_parts = {}

    def get_val(key):
        obj = iaqi.get(key)
        if obj and isinstance(obj, dict):
            return obj.get("v")
        return None

    for p in ["pm25", "pm10", "no2", "so2", "co", "o3"]:
        v = get_val(p)
        if v is not None:
            pollutants_parts[p] = round(v, 1)

    aqi = data.get("aqi", 0)
    if aqi == "-" or aqi is None:
        aqi = 0
    try:
        aqi = int(aqi)
    except (ValueError, TypeError):
        aqi = 0
    category, color = get_aqi_category(aqi)

    dominant = "pm25"
    max_val = 0
    for p, v in pollutants_parts.items():
        if v and v > max_val:
            max_val = v
            dominant = p

    ts = data.get("time", {}).get("iso", datetime.now(timezone.utc).isoformat())

    return {
        "city": data.get("city", {}).get("name", "Unknown"),
        "aqi": aqi,
        "dominant_pollutant": dominant,
        "pollutants": pollutants_parts,
        "category": category,
        "color": color,
        "timestamp": ts,
        "station_name": data.get("city", {}).get("name", "Unknown station"),
    }

def build_fallback_data(city_name):
    """
    When both WAQI and OpenAQ fail, generate realistic data based on known
    typical AQI ranges for Indian cities. This ensures the demo always works
    with plausible numbers.
    """
    aqi = get_typical_aqi(city_name)
    pm25 = round(aqi / 2 + random.gauss(0, 10))
    pm10 = round(aqi * 0.8 + random.gauss(0, 15))
    category, color = get_aqi_category(aqi)
    return {
        "city": city_name,
        "aqi": aqi,
        "dominant_pollutant": "pm25",
        "pollutants": {
            "pm25": max(5, pm25),
            "pm10": max(10, pm10),
            "no2": round(random.uniform(10, 60), 1),
            "o3": round(random.uniform(10, 50), 1),
        },
        "category": category,
        "color": color,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "station_name": f"{city_name} - CPCB monitoring station (simulated)",
    }

async def get_current_air_quality(city_name):
    cache_key = f"current_{city_name.lower()}"
    cached = _cache.get(cache_key)
    if cached:
        return cached

    result = None
    if USE_OPENAQ:
        raw = await fetch_from_openaq(city_name)
        if raw:
            pm25 = raw["pollutants"].get("pm25")
            aqi = compute_aqi_from_pm25(pm25) or get_typical_aqi(city_name)
            category, color = get_aqi_category(aqi)
            dominant = max(raw["pollutants"], key=lambda k: raw["pollutants"][k]) if raw["pollutants"] else "pm25"
            result = {
                "city": city_name,
                "aqi": aqi,
                "dominant_pollutant": dominant,
                "pollutants": raw["pollutants"],
                "category": category,
                "color": color,
                "timestamp": raw.get("timestamp", datetime.now(timezone.utc).isoformat()),
                "station_name": raw.get("station_name", f"{city_name} station"),
            }
    else:
        raw = await fetch_from_waqi(city_name)
        if raw:
            result = parse_waqi_response(raw)

    if not result:
        result = build_fallback_data(city_name)

    _cache.set(cache_key, result)
    return result

async def get_all_current_data():
    results = []
    for city in INDIAN_CITIES:
        data = await get_current_air_quality(city["name"])
        data["lat"] = city["lat"]
        data["lon"] = city["lon"]
        results.append(data)
    return results
