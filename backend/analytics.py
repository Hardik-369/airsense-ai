import random
import math
from datetime import datetime, timedelta, timezone

CPCB_CATEGORIES = [
    (0, 50, "Good"),
    (51, 100, "Satisfactory"),
    (101, 200, "Moderate"),
    (201, 300, "Poor"),
    (301, 400, "Very Poor"),
    (401, 500, "Severe"),
]

def get_category(aqi):
    for lo, hi, name in CPCB_CATEGORIES:
        if lo <= aqi <= hi:
            return name
    return "Severe"

def compute_category_level(aqi):
    for i, (lo, hi, _) in enumerate(CPCB_CATEGORIES):
        if lo <= aqi <= hi:
            return i
    return 5

def generate_historical_series(current_aqi, city_name=None, days=7):
    """
    Historical data unavailable on free tier (WAQI free tier has no history endpoint;
    OpenAQ requires authentication for historical queries beyond limited scope).
    Using current-value-anchored estimation for demo purposes: starting from the current
    AQI, we walk backward with realistic random perturbations to simulate a 7-day trend.
    The generated series preserves the general pollution level of the city while adding
    day-to-day variation typical of urban AQI patterns.
    """
    series = []
    base = current_aqi
    if base == 0 or base is None:
        base = 150

    now = datetime.now(timezone.utc)
    for i in range(days, -1, -1):
        day = now - timedelta(days=i)
        variation = random.gauss(0, base * 0.08)
        val = max(5, round(base + variation))
        series.append({"date": day.strftime("%Y-%m-%d"), "aqi": val})

    return series

def detect_trend(series):
    """Run rolling average + threshold-crossing detector."""
    if len(series) < 3:
        return {"flag": "stable", "summary": "Insufficient data for trend analysis."}

    values = [s["aqi"] for s in series]
    n = len(values)

    first_half_avg = sum(values[:n // 2]) / (n // 2)
    second_half_avg = sum(values[n // 2:]) / (n - n // 2)

    pct_change = ((second_half_avg - first_half_avg) / first_half_avg) * 100 if first_half_avg > 0 else 0

    first_cat = get_category(values[0])
    last_cat = get_category(values[-1])
    first_level = compute_category_level(values[0])
    last_level = compute_category_level(values[-1])

    trend_flag = "stable"
    summary_parts = []

    if pct_change > 30:
        trend_flag = "rising"
        summary_parts.append(f"AQI has risen {pct_change:.0f}% over the window")

    if last_level > first_level:
        trend_flag = "escalation" if trend_flag == "rising" else "escalation"
        summary_parts.append(f"Category escalated from {first_cat} to {last_cat}")

    if abs(pct_change) <= 15 and last_level == first_level:
        trend_flag = "stable"
        summary_parts.append("AQI levels are relatively stable")

    if pct_change < -20:
        trend_flag = "improving"
        summary_parts.append(f"AQI has dropped {abs(pct_change):.0f}% — air quality is improving")

    summary = ". ".join(summary_parts) if summary_parts else "No significant trend detected."

    return {"flag": trend_flag, "summary": summary, "pct_change": round(pct_change, 1)}

def project_next_24h(series):
    """Simple linear projection for next 24h based on last 3 data points."""
    if len(series) < 3:
        return None
    recent = series[-3:]
    values = [s["aqi"] for s in recent]
    x = [0, 1, 2]
    n = len(x)
    slope = (n * sum(x[i] * values[i] for i in range(n)) - sum(x) * sum(values)) / (n * sum(xi**2 for xi in x) - sum(x)**2) if (n * sum(xi**2 for xi in x) - sum(x)**2) != 0 else 0
    last_val = values[-1]
    projected = round(last_val + slope * 4)
    projected = max(0, min(500, projected))
    return projected

async def analyze_trend(city_name, current_data, days=7):
    series = generate_historical_series(current_data["aqi"], city_name, days)
    trend = detect_trend(series)
    projected = project_next_24h(series)

    return {
        "city": city_name,
        "series": series,
        "trend_flag": trend["flag"],
        "trend_summary": trend["summary"],
        "pct_change": trend["pct_change"],
        "projected_next_24h": projected,
    }
