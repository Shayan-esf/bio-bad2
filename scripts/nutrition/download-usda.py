#!/usr/bin/env python3
"""
Download and index official USDA FoodData Central (SR Legacy + Foundation Foods)
into a compact, unit-verified reference JSON at `.scratch/usda-fdc/usda_reference.json`.

Zero third-party dependencies (Python 3.10+ stdlib only).
"""

import argparse
import csv
import io
import json
import sys
import urllib.request
import zipfile
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CACHE_DIR = ROOT / ".scratch" / "usda-fdc"
OUTPUT_JSON = CACHE_DIR / "usda_reference.json"

DATASETS = [
    {
        "source_key": "usda_sr_legacy",
        "label": "USDA FoodData Central - SR Legacy (2018-04, CC0)",
        "url": "https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip",
        "filename": "FoodData_Central_sr_legacy_food_csv_2018-04.zip",
    },
    {
        "source_key": "usda_foundation",
        "label": "USDA FoodData Central - Foundation Foods (2026-10-29, CC0)",
        "url": "https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_foundation_food_csv_2026-10-29.zip",
        "filename": "FoodData_Central_foundation_food_csv_2026-10-29.zip",
    },
]

# Target micronutrients & cholesterol: (target_key, expected_unit, decimal_places)
MICRO_NUTRIENT_IDS = {
    "1089": ("iron", "mg", 2),
    "1095": ("zinc", "mg", 2),
    "1087": ("calcium", "mg", 0),
    "1090": ("magnesium", "mg", 0),
    "1092": ("potassium", "mg", 0),
    "1106": ("vitamin_a", "mcg", 0),   # Vitamin A, RAE
    "1162": ("vitamin_c", "mg", 1),    # Vitamin C, total ascorbic acid
    "1185": ("vitamin_k", "mcg", 1),   # Vitamin K (phylloquinone)
    "1175": ("vitamin_b6", "mg", 2),   # Vitamin B-6
    "1114": ("vitamin_d", "mcg", 1),   # Vitamin D (D2 + D3)
    "1178": ("vitamin_b12", "mcg", 2), # Vitamin B-12
    "1177": ("folate", "mcg", 0),      # Folate, total
    "1253": ("cholesterol", "mg", 1),  # Cholesterol
}

# Macro nutrient IDs used strictly for macro-distance validation (priority order)
MACRO_NUTRIENT_IDS = {
    "1008": ("kcal", "kcal", 1),       # Energy (KCAL)
    "2047": ("kcal_atwater_g", "kcal", 1),
    "2048": ("kcal_atwater_s", "kcal", 1),
    "1003": ("protein", "g", 1),
    "1004": ("fat", "g", 1),
    "1085": ("fat_nlea", "g", 1),
    "1005": ("carbs", "g", 1),
    "1079": ("fiber", "g", 1),
}

ALL_TRACKED_IDS = set(MICRO_NUTRIENT_IDS.keys()) | set(MACRO_NUTRIENT_IDS.keys())


def normalize_unit(raw_unit: str) -> str:
    u = (raw_unit or "").strip().lower()
    if u in ("ug", "µg", "μg", "mcg", "mcg_rae"):
        return "mcg"
    if u == "mg":
        return "mg"
    if u == "g":
        return "g"
    if u == "kcal":
        return "kcal"
    return u


def convert_value(val: float, from_unit: str, to_unit: str) -> float:
    if from_unit == to_unit:
        return val
    if from_unit == "g" and to_unit == "mg":
        return val * 1000.0
    if from_unit == "mg" and to_unit == "mcg":
        return val * 1000.0
    if from_unit == "mcg" and to_unit == "mg":
        return val / 1000.0
    raise ValueError(f"Unsupported unit conversion: {from_unit} -> {to_unit}")


def round_val(val: float, decimals: int):
    if decimals == 0:
        return int(round(val))
    return round(val, decimals)


def download_file(url: str, dest: Path, force: bool = False) -> None:
    if dest.exists() and not force and dest.stat().st_size > 100_000:
        print(f"[skip] Already cached: {dest.name} ({dest.stat().st_size / 1_048_576:.1f} MB)")
        return
    print(f"[download] {url} -> {dest.name} ...")
    req = urllib.request.Request(url, headers={"User-Agent": "BioPod-Nutrition-Pipeline/1.0"})
    with urllib.request.urlopen(req, timeout=120) as resp, open(dest, "wb") as out:
        while True:
            chunk = resp.read(1024 * 256)
            if not chunk:
                break
            out.write(chunk)
    print(f"[ok] Downloaded {dest.name} ({dest.stat().st_size / 1_048_576:.1f} MB)")


def find_member(zf: zipfile.ZipFile, basename: str) -> str:
    for name in zf.namelist():
        if name.endswith("/" + basename) or name == basename:
            return name
    raise FileNotFoundError(f"{basename} not found inside {zf.filename}")


def parse_usda_zip(zip_path: Path, source_key: str) -> dict:
    foods = {}
    with zipfile.ZipFile(zip_path, "r") as zf:
        # 1. Read nutrient.csv to verify unit_name for each nutrient_id
        nutrient_units = {}
        with zf.open(find_member(zf, "nutrient.csv")) as f:
            reader = csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"))
            for row in reader:
                nid = row["id"].strip()
                if nid in ALL_TRACKED_IDS:
                    nutrient_units[nid] = normalize_unit(row.get("unit_name", ""))

        # 2. Read food.csv
        with zf.open(find_member(zf, "food.csv")) as f:
            reader = csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"))
            for row in reader:
                fdc_id = row["fdc_id"].strip()
                desc = (row.get("description") or "").strip()
                if not fdc_id or not desc:
                    continue
                foods[fdc_id] = {
                    "fdcId": fdc_id,
                    "description": desc,
                    "source": source_key,
                    "macros": {},
                    "nutrients": {},
                }

        # 3. Read food_nutrient.csv
        with zf.open(find_member(zf, "food_nutrient.csv")) as f:
            reader = csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"))
            for row in reader:
                fdc_id = row["fdc_id"].strip()
                if fdc_id not in foods:
                    continue
                nid = row["nutrient_id"].strip()
                if nid not in ALL_TRACKED_IDS:
                    continue
                amt_str = (row.get("amount") or "").strip()
                if amt_str == "":
                    continue
                try:
                    raw_val = float(amt_str)
                except ValueError:
                    continue
                if raw_val < 0:
                    continue

                src_unit = nutrient_units.get(nid, "")
                if nid in MICRO_NUTRIENT_IDS:
                    key, target_unit, dec = MICRO_NUTRIENT_IDS[nid]
                    converted = convert_value(raw_val, src_unit, target_unit)
                    foods[fdc_id]["nutrients"][key] = round_val(converted, dec)
                elif nid in MACRO_NUTRIENT_IDS:
                    key, target_unit, dec = MACRO_NUTRIENT_IDS[nid]
                    converted = convert_value(raw_val, src_unit, target_unit)
                    foods[fdc_id]["macros"][key] = round_val(converted, dec)

    # Normalize fallback macro keys (Foundation Foods sometimes uses Atwater kcal / NLEA fat)
    cleaned = {}
    for fdc_id, rec in foods.items():
        m = rec["macros"]
        kcal = m.get("kcal")
        if kcal is None:
            kcal = m.get("kcal_atwater_g") if m.get("kcal_atwater_g") is not None else m.get("kcal_atwater_s")
        fat = m.get("fat") if m.get("fat") is not None else m.get("fat_nlea")
        rec["macros"] = {
            "kcal": kcal,
            "protein": m.get("protein"),
            "fat": fat,
            "carbs": m.get("carbs"),
            "fiber": m.get("fiber"),
        }
        # Only retain entries that actually have at least 1 tracked micronutrient or cholesterol
        if rec["nutrients"]:
            cleaned[fdc_id] = rec

    print(f"[parsed] {source_key}: {len(cleaned)} foods with verified micronutrients")
    return cleaned


def main() -> int:
    parser = argparse.ArgumentParser(description="Download and index official USDA FDC data.")
    parser.add_argument("--force", action="store_true", help="Re-download zip files even if cached.")
    args = parser.parse_args()

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    combined = {}
    sources_meta = {}

    for ds in DATASETS:
        zip_path = CACHE_DIR / ds["filename"]
        download_file(ds["url"], zip_path, force=args.force)
        parsed = parse_usda_zip(zip_path, ds["source_key"])
        combined.update(parsed)
        sources_meta[ds["source_key"]] = ds["label"]

    payload = {
        "_meta": {
            "generatedAt": date.today().isoformat(),
            "totalFoods": len(combined),
            "sources": sources_meta,
            "units": {k: u for (_, (k, u, _)) in MICRO_NUTRIENT_IDS.items()},
        },
        "foods": combined,
    }

    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)

    print(f"[done] Wrote {OUTPUT_JSON} ({len(combined)} foods, {OUTPUT_JSON.stat().st_size / 1_048_576:.2f} MB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
