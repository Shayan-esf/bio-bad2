#!/usr/bin/env python3
"""
Validate `api/modules/calories/data/food_micronutrients.json` against `foods.csv`,
`foods.json`, `high_protein_foods.json`, and physiological/schema invariants.
"""

import csv
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FOODS_CSV = ROOT / "api" / "modules" / "calories" / "data" / "foods.csv"
FOODS_JSON = ROOT / "api" / "modules" / "calories" / "data" / "foods.json"
HIGH_PROTEIN_JSON = ROOT / "api" / "modules" / "calories" / "data" / "high_protein_foods.json"
MICRONUTRIENTS_JSON = ROOT / "api" / "modules" / "calories" / "data" / "food_micronutrients.json"

NUTRIENT_BOUNDS = {
    "iron": ("mg", 0, 150),
    "zinc": ("mg", 0, 100),
    "calcium": ("mg", 0, 2500),
    "magnesium": ("mg", 0, 1200),
    "potassium": ("mg", 0, 6000),
    "vitamin_a": ("mcg", 0, 15000),
    "vitamin_c": ("mg", 0, 3000),
    "vitamin_k": ("mcg", 0, 2000),
    "vitamin_b6": ("mg", 0, 20),
    "vitamin_d": ("mcg", 0, 250),
    "vitamin_b12": ("mcg", 0, 200),
    "folate": ("mcg", 0, 2000),
}

VALID_GI_LEVELS = {"very_low", "low", "medium", "high", "very_high"}


def check_entry(raw_id: str, key: str, obj: dict, expected_unit: str, expected_basis: str, lo: float, hi: float, sources: dict, errors: list):
    val = obj.get("value")
    if not isinstance(val, (int, float)) or isinstance(val, bool) or not math.isfinite(val):
        errors.append(f"{raw_id}.{key}: invalid value {val!r}")
        return
    if val < lo or val > hi:
        errors.append(f"{raw_id}.{key}: value {val} out of bounds [{lo}, {hi}]")
    if obj.get("unit") != expected_unit:
        errors.append(f"{raw_id}.{key}: unit {obj.get('unit')!r} != {expected_unit!r}")
    if obj.get("basis") != expected_basis:
        errors.append(f"{raw_id}.{key}: basis {obj.get('basis')!r} != {expected_basis!r}")
    if obj.get("source") not in sources:
        errors.append(f"{raw_id}.{key}: unknown source {obj.get('source')!r}")
    if not obj.get("sourceId"):
        errors.append(f"{raw_id}.{key}: missing sourceId")
    if not obj.get("matchType"):
        errors.append(f"{raw_id}.{key}: missing matchType")


def main() -> int:
    if not MICRONUTRIENTS_JSON.exists():
        print(f"[FAIL] Missing {MICRONUTRIENTS_JSON}")
        return 1

    valid_ids = set()
    with open(FOODS_CSV, encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            rid = (row.get("id") or "").strip()
            if rid:
                valid_ids.add(rid)
    for path in (FOODS_JSON, HIGH_PROTEIN_JSON):
        if path.exists():
            for item in json.load(open(path, encoding="utf-8")):
                if item.get("id"):
                    valid_ids.add(str(item["id"]))

    data = json.load(open(MICRONUTRIENTS_JSON, encoding="utf-8"))
    meta = data.get("_meta") or {}
    sources = meta.get("sources") or {}
    items = data.get("items") or {}

    errors = []
    if meta.get("schemaVersion") != 2:
        errors.append(f"Unexpected schemaVersion: {meta.get('schemaVersion')}")
    if not items:
        errors.append("items map is empty")

    for raw_id, rec in items.items():
        if raw_id not in valid_ids:
            errors.append(f"{raw_id}: not found in foods.csv, foods.json, or high_protein_foods.json")
        if "gl" in rec:
            errors.append(f"{raw_id}: static 'gl' must not be stored per 100g (compute dynamically per serving)")

        nutrients = rec.get("nutrients") or {}
        for key, obj in nutrients.items():
            if key not in NUTRIENT_BOUNDS:
                errors.append(f"{raw_id}: unknown nutrient key '{key}'")
                continue
            unit, lo, hi = NUTRIENT_BOUNDS[key]
            check_entry(raw_id, key, obj, unit, "per_100g", lo, hi, sources, errors)

        if "cholesterol" in rec and rec["cholesterol"] is not None:
            check_entry(raw_id, "cholesterol", rec["cholesterol"], "mg", "per_100g", 0, 3500, sources, errors)

        if "gi" in rec and rec["gi"] is not None:
            gi_obj = rec["gi"]
            check_entry(raw_id, "gi", gi_obj, "gi_glucose_100", "glucose_100", 1, 115, sources, errors)
            if gi_obj.get("level") not in VALID_GI_LEVELS:
                errors.append(f"{raw_id}.gi: invalid level {gi_obj.get('level')!r}")

    if errors:
        print(f"[FAIL] Found {len(errors)} validation errors:")
        for e in errors[:25]:
            print("  -", e)
        return 1

    print(f"[PASS] Validated {len(items)} verified food items in {MICRONUTRIENTS_JSON.name} (0 errors)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
