"""AIRMS Demand Forecasting script.

Reads completed daily order aggregates from stdin as JSON:
[{"day": "2026-11-25", "container_size": "Round gallon", "gallons": 18}, ...]
Outputs a 7-day (or N-day) forecast JSON array to stdout.
"""
import json
import sys
from datetime import date, timedelta


def forecast_series(rows, size, horizon):
    series = [int(r["gallons"]) for r in rows if r.get("container_size") == size]
    if not series:
        avg = 0
        slope = 0.0
    else:
        recent = series[-7:]
        avg = sum(recent) / len(recent)
        if len(recent) >= 2:
            slope = (recent[-1] - recent[0]) / max(1, len(recent) - 1)
        else:
            slope = 0.0

    today = date.today()
    out = []
    for i in range(1, horizon + 1):
        pred = max(0, round(avg + slope * 0.25 * i))
        out.append({
            "forecast_date": (today + timedelta(days=i)).isoformat(),
            "container_size": size,
            "predicted_quantity": pred,
            "model_used": "python_weighted_moving_avg",
        })
    return out


def main():
    horizon = int(sys.argv[1]) if len(sys.argv) > 1 else 7
    raw = sys.stdin.read().strip()
    history = json.loads(raw) if raw else []

    results = []
    for size in ("Round gallon", "Slim gallon"):
        results.extend(forecast_series(history, size, horizon))

    print(json.dumps(results))


if __name__ == "__main__":
    main()
