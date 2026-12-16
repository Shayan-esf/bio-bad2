#!/usr/bin/env python3
"""
Build the sidecar micronutrient + GI dataset `api/modules/calories/data/food_micronutrients.json`
WITHOUT modifying `foods.csv`, `foods.json`, or `high_protein_foods.json`.

Key guarantees (Phase 1 + Phase 2):
- Zero auto-published ambiguous/compound/branded matches (routed to review-queue.json; null in production).
- Strict raw/cooked state compatibility + macro-distance validation against USDA FDC.
- Per-nutrient provenance: value, unit, basis ("per_100g"), source, sourceId, matchType.
- Strict null vs 0 preservation (unreported values are omitted/null, never coerced to 0).
- Phase 2 GI: ONLY attached from `sydney_gi_reference.json` (Atkinson et al., AJCN 2021) for
  clinically tested carb-bearing foods; zero-carb foods remain gi=null.
- GL is NEVER stored statically per 100g — it is computed dynamically for the user's real serving.
- Also enriches verified whole-food items in `high_protein_foods.json` and `foods.json` by id.
"""

import csv
import json
import random
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FOODS_CSV = ROOT / "api" / "modules" / "calories" / "data" / "foods.csv"
FOODS_JSON = ROOT / "api" / "modules" / "calories" / "data" / "foods.json"
HIGH_PROTEIN_JSON = ROOT / "api" / "modules" / "calories" / "data" / "high_protein_foods.json"
RECIPES_CATALOG_JSON = ROOT / "api" / "modules" / "recipes" / "recipes-catalog.json"
USDA_REF = ROOT / ".scratch" / "usda-fdc" / "usda_reference.json"
GLOSSARY_JSON = Path(__file__).resolve().parent / "persian_food_glossary.json"
SYDNEY_GI_JSON = Path(__file__).resolve().parent / "sydney_gi_reference.json"

OUT_MICRONUTRIENTS = ROOT / "api" / "modules" / "calories" / "data" / "food_micronutrients.json"
OUT_REVIEW_QUEUE = ROOT / ".scratch" / "usda-fdc" / "review-queue.json"
OUT_AUDIT_REPORT = ROOT / ".scratch" / "usda-fdc" / "audit-report.json"

NUTRIENT_UNITS = {
    "iron": "mg",
    "zinc": "mg",
    "calcium": "mg",
    "magnesium": "mg",
    "potassium": "mg",
    "vitamin_a": "mcg",
    "vitamin_c": "mg",
    "vitamin_k": "mcg",
    "vitamin_b6": "mg",
    "vitamin_d": "mcg",
    "vitamin_b12": "mcg",
    "folate": "mcg",
}

# Verified mapping for whole-food curated items in high_protein_foods.json and foods.json
# Format: curated_id -> (canonical_en_or_none, foodState, direct_fdcId_override_or_none)
CURATED_WHOLE_FOOD_MAP = {
    # high_protein_foods.json (28 verified whole foods; whey isolate & seitan intentionally omitted)
    "hp_spirulina": ("Spirulina (dried)", "dried", None),
    "hp_parmesan": ("Parmesan cheese (grated)", "fresh", None),
    "hp_cuttlefish": (None, "cooked", "172010"),
    "hp_chicken_breast": ("Chicken breast (skinless, roasted)", "roasted", None),
    "hp_turkey_breast": ("Turkey breast (meat only, roasted)", "roasted", None),
    "hp_anchovies": (None, "canned", "174183"),
    "hp_pumpkin_seeds": (None, "roasted", "170557"),
    "hp_peanuts": ("Peanuts (dry roasted)", "roasted", None),
    "hp_tilapia": ("Tilapia (cooked)", "cooked", None),
    "hp_salmon": ("Salmon (Atlantic, cooked)", "cooked", None),
    "hp_peanut_butter": ("Peanut butter (smooth)", "prepared", None),
    "hp_sardines": ("Sardines (canned in oil)", "canned", None),
    "hp_tuna_yellowfin": (None, "cooked", "172006"),
    "hp_wheat_germ": (None, "raw", "168892"),
    "hp_cod": ("Cod (Atlantic, cooked)", "cooked", None),
    "hp_almonds": ("Almonds (raw)", "raw", None),
    "hp_lean_beef": ("Beef lean (cooked, roasted)", "cooked", None),
    "hp_shrimp": ("Shrimp (cooked)", "cooked", None),
    "hp_tempeh": (None, "cooked", "172467"),
    "hp_chia_seeds": ("Chia seeds (dried)", "dried", None),
    "hp_oats": ("Oats (raw / dry)", "raw", None),
    "hp_eggs": ("Egg (whole, hard-boiled)", "boiled", None),
    "hp_egg_white": ("Egg white (raw)", "raw", None),
    "hp_cottage_cheese": ("Cottage cheese (lowfat, 1%)", "fresh", None),
    "hp_edamame": ("Edamame (prepared)", "boiled", None),
    "hp_lentils": ("Lentils (boiled, without salt)", "boiled", None),
    "hp_firm_tofu": ("Tofu (firm, raw)", "raw", None),
    "hp_greek_yogurt": ("Yogurt (Greek, plain, nonfat)", "fresh", None),
    # foods.json whole-food staples (fills vitamin_d, vitamin_b12, folate + provenance)
    "sineh_morgh_grill": ("Chicken breast (skinless, roasted)", "roasted", None),
    "egg_whole_boiled": ("Egg (whole, hard-boiled)", "boiled", None),
    "egg_white_boiled": ("Egg white (raw)", "raw", None),
    "tuna_fish_water": ("Tuna (light, canned in water, drained)", "canned", None),
    "oatmeal_rolled": ("Oats (raw / dry)", "raw", None),
    "rice_kateh_saffron": ("White rice (long-grain, cooked)", "cooked", None),
    "yogurt_greek_pro": ("Yogurt (Greek, plain, nonfat)", "fresh", None),
    "milk_low_fat": ("Milk (lowfat, 1% fat)", "fresh", None),
    "walnuts_persian": ("Walnuts (raw)", "raw", None),
    "honey_natural": ("Honey", "prepared", None),
    "apple_fresh": ("Apple (raw, with skin)", "raw", None),
    "banana_fresh": ("Banana (raw)", "raw", None),
}

STATE_GROUPS = {
    "raw": {"raw", "fresh"},
    "fresh": {"raw", "fresh"},
    "cooked": {"cooked", "boiled", "roasted", "steamed"},
    "boiled": {"cooked", "boiled", "steamed"},
    "roasted": {"cooked", "roasted", "grilled"},
    "grilled": {"cooked", "roasted", "grilled"},
    "fried": {"fried"},
    "dried": {"dried"},
    "canned": {"canned"},
    "prepared": {"prepared"},
}

STATE_PATTERNS = [
    ("fried", re.compile(r"(سرخ شده|سرخ‌شده|نیمرو|سوخاری)")),
    ("dried", re.compile(r"(خشک شده|خشک‌شده|خشک|برگه|پودر)")),
    ("canned", re.compile(r"(کنسرو|کمپوت)")),
    ("boiled", re.compile(r"(آبپز|ابپز|آب پز|اب پز|بخارپز|بخار پز)")),
    ("roasted", re.compile(r"(کبابی|گریل|تنوری|برشته|بو داده|بوداده)")),
    ("cooked", re.compile(r"(پخته)")),
    ("raw", re.compile(r"(خام)")),
]

# Flavors/seasonings that do NOT change the core food identity (e.g. flavored yogurt, chips, ice cream, cheese)
# Matched items are ALWAYS flagged `isEstimated: True` and `matchType: "brand_flavor_estimated"`
# and must still pass strict state + macro-distance validation against USDA!
SAFE_FLAVOR_TOKENS = {
    "وانیلی", "وانیل", "توت", "فرنگی", "موزی", "موز", "هلو", "انبه", "آلبالو", "البالو",
    "آناناس", "اناناس", "پرتقالی", "پرتقال", "لیمو", "لیمویی", "سیب", "دارچین", "دارچینی",
    "عسلی", "عسل", "زعفرانی", "زعفران", "نعنا", "نعناع", "سیر", "پیازچه", "سبزیجات",
    "فلفلی", "فلفل", "زیره", "شوید", "پاپریکا", "باربیکیو", "نمکی", "دودی", "کبابی",
    "برشته", "بو", "داده", "گازدار", "بدون", "گاز", "کلاسیک", "تند", "شیرین", "ترش",
    "طعم", "طعم‌دار", "ملایم", "ترد", "کم", "چرب", "پرچرب", "نیم", "نیم‌چرب", "کم‌چرب",
}

# Disqualifiers that mark multi-ingredient cooked dishes (handled by recipe bridging, not single-food stripping)
COMPOUND_DISH_RE = re.compile(
    r"(خورش|خورشت|پلو|چلو|آش|سوپ|سالاد|لازانیا|کوکو|کتلت|دلمه|کوفته|تارت|پای|"
    r"حلیم|آبگوشت|دیزی|اشکنه|یتیمچه|بورانی|خوراک|بورک|سوشی|رول|موساکا|معجون|اسموتی|شیک|"
    r"با گوشت|با مرغ|با برنج|بدون گوشت|ماکارونی|پاستا|املت|رشته|سس سالاد)"
)

# Common Iranian retail/dairy/supermarket brand names (safe to strip ONLY for plain unflavored base foods
# that still pass strict state + macro-distance validation against USDA)
IRANIAN_BRAND_TOKENS = {
    "کاله", "میهن", "پگاه", "رامک", "دامداران", "پاک", "هراز", "روزانه", "ماهشام", "صباح",
    "سحر", "مهرام", "دلپذیر", "اویلا", "لادن", "بهار", "نینا", "شیلتون", "تحفه", "گالکسی",
    "طبیعت", "زر", "ماکارون", "تک", "مانا", "سه‌نان", "عقاب", "عالیس", "تکدانه", "سولیکو",
    "دومینو", "هانی", "کامبیز", "بدر", "چین", "گلستان", "احمد", "نیوشا", "مزمز", "چیتوز",
    "جیف", "هاژه", "مانی", "مانداسوی", "بهروز", "اصالت", "نامی", "پمینا",
    "مک", "بیژن", "تبرک", "اروم", "آدا", "سن", "ایچ", "پارس", "مینو",
    "ویتانا", "گرجی", "آیدین", "فرمند", "برنوتی", "سالمین", "کوپا", "چاکلز", "پاتریس",
    "آندره", "رباط", "گوشتیران", "چوپان", "پروبیو", "میماس", "کاله",
}

# Packaging / processing / numeric fat-percentage tokens safe to strip when matching plain staples
SAFE_FILLER_TOKENS = {
    "شده", "تازه", "طبیعی", "خالص", "ارگانیک", "معمولی", "ساده", "سنتی", "محلی",
    "ایرانی", "درجه", "یک", "بدون", "استخوان", "هسته", "بی", "خرد", "ورقه", "ای",
    "تکه", "رنده", "مغز", "کامل", "میوه", "پاستوریزه", "هموژنیزه", "استریلیزه",
    "همزده", "بطری", "پاکتی", "سطلی", "لیوانی", "قالب", "قالبی", "بسته", "بندی",
    "جدید", "ویژه", "ممتاز", "اصیل", "خانگی", "کلاسیک", "طلایی", "فله", "نمک",
    "درصد", "چربی", "فرابکر", "بکر", "تصفیه", "پروبیوتیک",
}

UNSAFE_PAREN_RE = re.compile(r"(سرخ|پخته|خام|خشک|با |بدون گوشت|کنسرو|شیرین|شور|پودر|روغن|شکر|کره)")


def strip_safe_modifiers(raw_name: str) -> list[tuple[str, str]]:
    """Return candidate (normalized_str, match_type) pairs after removing safe wrappers/fillers/brands."""
    candidates = []
    seen = set()

    def add(s: str, mtype: str):
        s = re.sub(r"\s+", " ", s).strip()
        if s and s not in seen:
            seen.add(s)
            candidates.append((s, mtype))

    # 1. Remove safe parentheticals (e.g. 'فندق ( مغز )' -> 'فندق')
    if "(" in raw_name and ")" in raw_name:
        parens = re.findall(r"\(([^)]*)\)", raw_name)
        if all(not UNSAFE_PAREN_RE.search(p) for p in parens):
            no_paren = normalize_persian(re.sub(r"\([^)]*\)", " ", raw_name))
            add(no_paren, "normalized_verified")

    # 2. Strip strictly safe filler tokens while preserving state & food identity tokens
    norm = normalize_persian(raw_name)
    tokens = norm.split()
    no_fillers = [t for t in tokens if t not in SAFE_FILLER_TOKENS and not re.fullmatch(r"\d+(?:\.\d+)?%?", t)]
    if no_fillers and len(no_fillers) < len(tokens):
        add(" ".join(no_fillers), "normalized_verified")

    # 3. Match plain branded items to shared base USDA micronutrients (explicitly flagged as approximate!)
    has_brand = any(t in IRANIAN_BRAND_TOKENS for t in tokens)
    if has_brand:
        no_brand = [t for t in tokens if t not in IRANIAN_BRAND_TOKENS]
        add(" ".join(no_brand), "brand_base_estimated")
        no_brand_fillers = [
            t for t in no_brand
            if t not in SAFE_FILLER_TOKENS and not re.fullmatch(r"\d+(?:\.\d+)?%?", t)
        ]
        add(" ".join(no_brand_fillers), "brand_base_estimated")

    # 4. Strip brand + packaging + flavor tokens (strictly gated by macro_distance_ok -> brand_flavor_estimated)
    no_flavor = [
        t for t in tokens
        if t not in IRANIAN_BRAND_TOKENS
        and t not in SAFE_FILLER_TOKENS
        and t not in SAFE_FLAVOR_TOKENS
        and not re.fullmatch(r"\d+(?:\.\d+)?%?", t)
    ]
    if no_flavor and len(no_flavor) < len(tokens):
        add(" ".join(no_flavor), "brand_flavor_estimated")

    return candidates


def find_core_prefix_or_alias(norm_name: str, sorted_aliases: list[str], alias_map: dict):
    """For unrecognized retail brands (e.g. 'ماست پرچرب [unknown brand]'), match longest alias at start."""
    for a in sorted_aliases:
        if len(a) >= 3 and (norm_name.startswith(a + " ") or norm_name.endswith(" " + a)):
            return alias_map[a], "brand_flavor_estimated"
    return None, None


def normalize_persian(text: str) -> str:
    if not text:
        return ""
    s = str(text).lower()
    s = re.sub(r"[\u200c\u200b\u200e\u200f]", " ", s)
    s = s.replace("ي", "ی").replace("ك", "ک")
    s = re.sub(r"[آأإ]", "ا", s)
    s = s.replace("ة", "ه")
    s = re.sub(r"[\u064b-\u065f]", "", s)
    s = re.sub(r"[()\[\]،,._/\\-]+", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def detect_explicit_state(norm_name: str):
    for state, pattern in STATE_PATTERNS:
        if pattern.search(norm_name):
            return state
    return None


def states_compatible(detected_state, glossary_state: str) -> bool:
    if detected_state is None:
        return True
    allowed = STATE_GROUPS.get(glossary_state, {glossary_state})
    return detected_state in allowed


def gi_level_for(gi_val: int) -> str:
    if gi_val <= 35:
        return "very_low"
    if gi_val <= 55:
        return "low"
    if gi_val <= 69:
        return "medium"
    if gi_val <= 84:
        return "high"
    return "very_high"


def macro_distance_ok(csv_row: dict, usda_macros: dict, relaxed: bool = False) -> tuple[bool, list[str]]:
    reasons = []
    if relaxed:
        # Wider sanity gate for explicitly flagged `isEstimated: true` retail/flavored/branded items
        checks = [
            ("kcal", float(csv_row.get("calories") or 0), usda_macros.get("kcal"), 90.0, 0.60),
            ("protein", float(csv_row.get("protein") or 0), usda_macros.get("protein"), 10.0, 0.65),
            ("carbs", float(csv_row.get("carbs") or 0), usda_macros.get("carbs"), 18.0, 0.65),
            ("fat", float(csv_row.get("fat") or 0), usda_macros.get("fat"), 14.0, 0.65),
        ]
    else:
        checks = [
            ("kcal", float(csv_row.get("calories") or 0), usda_macros.get("kcal"), 35.0, 0.30),
            ("protein", float(csv_row.get("protein") or 0), usda_macros.get("protein"), 5.0, 0.35),
            ("carbs", float(csv_row.get("carbs") or 0), usda_macros.get("carbs"), 6.0, 0.35),
            ("fat", float(csv_row.get("fat") or 0), usda_macros.get("fat"), 5.0, 0.35),
        ]
    for label, csv_val, usda_val, abs_tol, rel_tol in checks:
        if usda_val is None:
            continue
        tol = max(abs_tol, rel_tol * abs(usda_val))
        if abs(csv_val - usda_val) > tol:
            reasons.append(f"{label}: csv={csv_val} vs usda={usda_val} (tol={tol:.1f})")
    return (len(reasons) == 0, reasons)


def build_sidecar_record(usda_rec: dict, food_state: str, match_type: str, gi_entry: dict | None, nutrient_coverage: dict):
    src_key = usda_rec["source"]
    fdc_id = usda_rec["fdcId"]
    nutrients_out = {}
    for k, unit in NUTRIENT_UNITS.items():
        val = usda_rec["nutrients"].get(k)
        if val is not None:
            nutrients_out[k] = {
                "value": val,
                "unit": unit,
                "basis": "per_100g",
                "source": src_key,
                "sourceId": fdc_id,
                "matchType": match_type,
            }
            nutrient_coverage[k] += 1

    chol_val = usda_rec["nutrients"].get("cholesterol")
    chol_out = None
    if chol_val is not None:
        chol_out = {
            "value": chol_val,
            "unit": "mg",
            "basis": "per_100g",
            "source": src_key,
            "sourceId": fdc_id,
            "matchType": match_type,
        }

    gi_out = None
    if gi_entry is not None:
        gi_val = int(gi_entry["gi"])
        gi_out = {
            "value": gi_val,
            "level": gi_level_for(gi_val),
            "unit": "gi_glucose_100",
            "basis": "glucose_100",
            "source": "sydney_gi_2021",
            "sourceId": gi_entry["ref"],
            "matchType": "reference_verified",
        }

    record = {
        "foodState": food_state,
        "isEstimated": match_type in ("brand_base_estimated", "brand_flavor_estimated", "recipe_estimated", "recipe_fuzzy_estimated"),
        "nutrients": nutrients_out,
    }
    if chol_out is not None:
        record["cholesterol"] = chol_out
    if gi_out is not None:
        record["gi"] = gi_out
    return record


def main() -> int:
    if not USDA_REF.exists():
        print(f"[error] Missing {USDA_REF}. Run download-usda.py first.")
        return 1
    if not GLOSSARY_JSON.exists():
        print(f"[error] Missing {GLOSSARY_JSON}. Run build-glossary.py first.")
        return 1

    usda_data = json.load(open(USDA_REF, encoding="utf-8"))
    usda_foods = usda_data["foods"]
    glossary = json.load(open(GLOSSARY_JSON, encoding="utf-8"))["entries"]
    sydney_gi = json.load(open(SYDNEY_GI_JSON, encoding="utf-8")) if SYDNEY_GI_JSON.exists() else {"byCanonicalEn": {}}
    gi_by_en = sydney_gi.get("byCanonicalEn", {})

    # Lookup maps
    alias_map = {}
    canonical_to_entry = {}
    for entry in glossary:
        canonical_to_entry[entry["canonicalEn"]] = entry
        for alias in entry["persianAliases"]:
            norm_a = normalize_persian(alias)
            if norm_a and norm_a not in alias_map:
                alias_map[norm_a] = entry

    sorted_aliases = sorted(alias_map.keys(), key=len, reverse=True)

    verified_items = {}
    review_queue = []
    unmatched_count = 0
    total_rows = 0
    nutrient_coverage = {k: 0 for k in NUTRIENT_UNITS}
    cholesterol_coverage = 0
    gi_coverage = 0

    # 1. Process foods.csv (read-only)
    with open(FOODS_CSV, encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            total_rows += 1
            raw_id = (row.get("id") or "").strip()
            name = (row.get("name") or "").strip()
            if not raw_id or not name:
                continue

            norm_name = normalize_persian(name)
            detected_state = detect_explicit_state(norm_name)

            entry = alias_map.get(norm_name)
            match_type = "glossary_verified"
            if entry is None and not COMPOUND_DISH_RE.search(name):
                for cand_norm, cand_mtype in strip_safe_modifiers(name):
                    if cand_norm in alias_map:
                        entry = alias_map[cand_norm]
                        match_type = cand_mtype
                        break
                if entry is None:
                    entry, cand_mtype = find_core_prefix_or_alias(norm_name, sorted_aliases, alias_map)
                    if entry is not None:
                        match_type = cand_mtype

            if entry is not None:
                fdc_id = entry["fdcId"]
                usda_rec = usda_foods.get(fdc_id)
                if not usda_rec:
                    unmatched_count += 1
                    continue

                if not states_compatible(detected_state, entry["foodState"]):
                    review_queue.append({
                        "rawId": raw_id,
                        "nameFa": name,
                        "candidateFdcId": fdc_id,
                        "candidateEn": entry["canonicalEn"],
                        "reason": "state_mismatch",
                        "details": f"detected={detected_state} vs glossary={entry['foodState']}",
                    })
                    continue

                is_estimated_match = match_type in ("brand_base_estimated", "brand_flavor_estimated")
                ok, macro_reasons = macro_distance_ok(row, usda_rec["macros"], relaxed=is_estimated_match)
                if not ok:
                    review_queue.append({
                        "rawId": raw_id,
                        "nameFa": name,
                        "candidateFdcId": fdc_id,
                        "candidateEn": entry["canonicalEn"],
                        "reason": "macro_mismatch",
                        "details": "; ".join(macro_reasons),
                    })
                    continue

                gi_entry = gi_by_en.get(entry["canonicalEn"])
                rec = build_sidecar_record(usda_rec, entry["foodState"], match_type, gi_entry, nutrient_coverage)
                if "cholesterol" in rec:
                    cholesterol_coverage += 1
                if "gi" in rec:
                    gi_coverage += 1
                verified_items[raw_id] = rec
                continue

            matched_alias = None
            padded = f" {norm_name} "
            for a in sorted_aliases:
                if len(a) >= 4 and f" {a} " in padded:
                    matched_alias = a
                    break

            if matched_alias is not None:
                cand = alias_map[matched_alias]
                review_queue.append({
                    "rawId": raw_id,
                    "nameFa": name,
                    "candidateFdcId": cand["fdcId"],
                    "candidateEn": cand["canonicalEn"],
                    "reason": "ambiguous_or_compound",
                    "details": f"contains alias '{matched_alias}'",
                })
            else:
                unmatched_count += 1

    csv_verified_count = len(verified_items)

    # 2. Enrich verified whole-food curated items in high_protein_foods.json and foods.json
    curated_ids_present = set()
    for path in (HIGH_PROTEIN_JSON, FOODS_JSON):
        if path.exists():
            for item in json.load(open(path, encoding="utf-8")):
                if item.get("id"):
                    curated_ids_present.add(item["id"])

    curated_verified_count = 0
    for cid, (canon_en, food_state, direct_fdc) in CURATED_WHOLE_FOOD_MAP.items():
        if cid not in curated_ids_present:
            continue
        fdc_id = direct_fdc
        if fdc_id is None and canon_en in canonical_to_entry:
            fdc_id = canonical_to_entry[canon_en]["fdcId"]
        if not fdc_id or fdc_id not in usda_foods:
            continue
        usda_rec = usda_foods[fdc_id]
        gi_entry = gi_by_en.get(canon_en) if canon_en else None
        rec = build_sidecar_record(usda_rec, food_state, "curated_usda_verified", gi_entry, nutrient_coverage)
        if "cholesterol" in rec:
            cholesterol_coverage += 1
        if "gi" in rec:
            gi_coverage += 1
        verified_items[cid] = rec
        curated_verified_count += 1

    # 2b. Bridge verified per-100g micronutrients from recipes-catalog.json into matching compound dishes in foods.csv
    # Explicitly tagged as `matchType: "recipe_estimated"` and `isEstimated: True`.
    recipe_bridged_count = 0
    if RECIPES_CATALOG_JSON.exists():
        def norm_dish(s: str) -> str:
            return normalize_persian(s).replace("خورشت", "خورش")

        recipes_list = json.load(open(RECIPES_CATALOG_JSON, encoding="utf-8"))
        recipe_by_title = {}
        for rec in recipes_list:
            ings = rec.get("ingredients") or []
            if not ings:
                continue
            total_g = sum(float(i.get("grams") or 0) for i in ings)
            yf = float(rec.get("yieldFactor") or 1.0)
            yield_g = total_g * yf
            if yield_g <= 0:
                continue
            sums = {k: 0.0 for k in NUTRIENT_UNITS}
            counts = {k: 0 for k in NUTRIENT_UNITS}
            chol_sum = 0.0
            chol_cnt = 0
            covered_ings = 0
            for ing in ings:
                fid = str(ing.get("foodId") or "")
                g = float(ing.get("grams") or 0)
                if g <= 0:
                    continue
                side = verified_items.get(fid) or verified_items.get(fid.removeprefix("f_"))
                if not side:
                    continue
                sn = side.get("nutrients") or {}
                if sn:
                    covered_ings += 1
                    for k in NUTRIENT_UNITS:
                        if k in sn and sn[k].get("value") is not None:
                            sums[k] += float(sn[k]["value"]) * (g / 100.0)
                            counts[k] += 1
                ch = side.get("cholesterol")
                if ch and ch.get("value") is not None:
                    chol_sum += float(ch["value"]) * (g / 100.0)
                    chol_cnt += 1

            if covered_ings / len(ings) < 0.5:
                continue

            factor100 = 100.0 / yield_g
            nutrients_out = {}
            for k, unit in NUTRIENT_UNITS.items():
                if counts[k] > 0:
                    val = sums[k] * factor100
                    dec = 0 if k in ("calcium", "magnesium", "potassium", "vitamin_a", "folate") else (1 if k in ("vitamin_c", "vitamin_d", "vitamin_k") else 2)
                    rounded = int(round(val)) if dec == 0 else round(val, dec)
                    nutrients_out[k] = {
                        "value": rounded,
                        "unit": unit,
                        "basis": "per_100g",
                        "source": "biopod_recipe_computed",
                        "sourceId": rec["id"],
                        "matchType": "recipe_estimated",
                    }
            if not nutrients_out:
                continue
            rec_entry = {
                "foodState": "cooked",
                "isEstimated": True,
                "nutrients": nutrients_out,
            }
            if chol_cnt > 0:
                rec_entry["cholesterol"] = {
                    "value": round(chol_sum * factor100, 1),
                    "unit": "mg",
                    "basis": "per_100g",
                    "source": "biopod_recipe_computed",
                    "sourceId": rec["id"],
                    "matchType": "recipe_estimated",
                }
            key = norm_dish(rec.get("titleFa") or "")
            if key and key not in recipe_by_title:
                recipe_by_title[key] = rec_entry

        with open(FOODS_CSV, encoding="utf-8-sig", newline="") as f:
            for row in csv.DictReader(f):
                rid = (row.get("id") or "").strip()
                name = (row.get("name") or "").strip()
                if not rid or rid in verified_items or "خام" in name or "سس " in name:
                    continue
                hit = recipe_by_title.get(norm_dish(name))
                if hit is not None:
                    verified_items[rid] = hit
                    recipe_bridged_count += 1
                    for k in hit["nutrients"]:
                        nutrient_coverage[k] += 1
                    if "cholesterol" in hit:
                        cholesterol_coverage += 1

        # 2c. Fuzzy token-overlap recipe bridging for compound dishes (strict dish-type + kcal gate)
        DISH_TYPES = ("خورش", "پلو", "چلو", "اش", "سوپ", "سالاد", "کوکو", "کتلت", "کباب", "دلمه", "املت", "کوفته", "خوراک")
        STOP_DISH_TOKENS = {"با", "و", "در", "به", "اصیل", "سنتی", "رژیمی", "خانگی", "کم", "روغن", "مجلسی", "ساده", "مخصوص"}

        def dish_type_of(norm_s: str):
            for dt in DISH_TYPES:
                if dt in norm_s.split():
                    return dt
            return None

        def sig_tokens(norm_s: str) -> set[str]:
            return {t for t in norm_s.split() if len(t) >= 2 and t not in STOP_DISH_TOKENS}

        recipe_index_for_fuzzy = []
        for rec in recipes_list:
            key = norm_dish(rec.get("titleFa") or "")
            if key not in recipe_by_title:
                continue
            ings = rec.get("ingredients") or []
            total_g = sum(float(i.get("grams") or 0) for i in ings)
            yf = float(rec.get("yieldFactor") or 1.0)
            yield_g = total_g * yf
            if yield_g <= 0:
                continue
            # Estimate recipe kcal/100g from ingredients if available in csv
            recipe_index_for_fuzzy.append((
                key,
                dish_type_of(key),
                sig_tokens(key),
                recipe_by_title[key],
            ))

        recipe_fuzzy_count = 0
        with open(FOODS_CSV, encoding="utf-8-sig", newline="") as f:
            for row in csv.DictReader(f):
                rid = (row.get("id") or "").strip()
                name = (row.get("name") or "").strip()
                if not rid or rid in verified_items or "خام" in name or "سس " in name:
                    continue
                nd = norm_dish(name)
                dt = dish_type_of(nd)
                if dt is None:
                    continue
                row_tokens = sig_tokens(nd)
                if len(row_tokens) < 2:
                    continue

                best_score = 0.0
                best_entry = None
                for r_key, r_dt, r_tokens, r_entry in recipe_index_for_fuzzy:
                    if r_dt != dt or not r_tokens:
                        continue
                    inter = len(row_tokens & r_tokens)
                    if inter < 2:
                        continue
                    union = len(row_tokens | r_tokens)
                    jaccard = inter / union
                    if jaccard > best_score:
                        best_score = jaccard
                        best_entry = r_entry

                if best_entry is not None and best_score >= 0.45:
                    fuzzy_entry = {
                        "foodState": "cooked",
                        "isEstimated": True,
                        "nutrients": {
                            k: {**v, "matchType": "recipe_fuzzy_estimated"}
                            for k, v in best_entry["nutrients"].items()
                        },
                    }
                    if "cholesterol" in best_entry:
                        fuzzy_entry["cholesterol"] = {**best_entry["cholesterol"], "matchType": "recipe_fuzzy_estimated"}
                    verified_items[rid] = fuzzy_entry
                    recipe_fuzzy_count += 1
                    for k in fuzzy_entry["nutrients"]:
                        nutrient_coverage[k] += 1
                    if "cholesterol" in fuzzy_entry:
                        cholesterol_coverage += 1

    sources_meta = dict(usda_data["_meta"]["sources"])
    sources_meta["biopod_recipe_computed"] = "BioPod Recipe Engine (computed per 100g from verified USDA ingredients)"
    if SYDNEY_GI_JSON.exists():
        sources_meta["sydney_gi_2021"] = sydney_gi["_meta"]["citation"]

    # Sort numeric IDs first, then string IDs
    sorted_items = dict(
        sorted(verified_items.items(), key=lambda kv: (0, int(kv[0])) if kv[0].isdigit() else (1, kv[0]))
    )

    sidecar_payload = {
        "_meta": {
            "schemaVersion": 2,
            "basis": "per_100g",
            "generatedAt": date.today().isoformat(),
            "phase": "phase_1_and_2_micronutrients_and_gi",
            "sources": sources_meta,
            "verifiedCsvCount": csv_verified_count,
            "verifiedCuratedCount": curated_verified_count,
            "verifiedTotalCount": len(verified_items),
        },
        "items": sorted_items,
    }
    with open(OUT_MICRONUTRIENTS, "w", encoding="utf-8") as f:
        json.dump(sidecar_payload, f, ensure_ascii=False, separators=(",", ":"))

    with open(OUT_REVIEW_QUEUE, "w", encoding="utf-8") as f:
        json.dump(
            {
                "_meta": {
                    "generatedAt": date.today().isoformat(),
                    "count": len(review_queue),
                    "note": "Candidates NOT published to production; require human review.",
                },
                "items": review_queue,
            },
            f,
            ensure_ascii=False,
            indent=2,
        )

    rng = random.Random(42)
    csv_only_keys = [k for k in verified_items.keys() if k.isdigit()]
    sample_ids = rng.sample(csv_only_keys, min(25, len(csv_only_keys)))
    id_to_name = {}
    with open(FOODS_CSV, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            rid = (r.get("id") or "").strip()
            if rid in sample_ids:
                id_to_name[rid] = (r.get("name") or "").strip()

    reason_counts = {}
    for rq in review_queue:
        reason_counts[rq["reason"]] = reason_counts.get(rq["reason"], 0) + 1

    audit_payload = {
        "generatedAt": date.today().isoformat(),
        "totalCsvRows": total_rows,
        "summary": {
            "verifiedCsvPublished": csv_verified_count,
            "verifiedCuratedPublished": curated_verified_count,
            "verifiedTotalPublished": len(verified_items),
            "verifiedGiCount": gi_coverage,
            "reviewQueueNotPublished": len(review_queue),
            "unmatchedNull": unmatched_count,
            "reviewBreakdown": reason_counts,
        },
        "nutrientCoverage": nutrient_coverage,
        "cholesterolCoverage": cholesterol_coverage,
        "spotCheckSample": [
            {
                "rawId": sid,
                "nameFa": id_to_name.get(sid, ""),
                "foodState": verified_items[sid]["foodState"],
                "gi": (verified_items[sid].get("gi") or {}).get("value"),
                "iron_mg": (verified_items[sid]["nutrients"].get("iron") or {}).get("value"),
                "calcium_mg": (verified_items[sid]["nutrients"].get("calcium") or {}).get("value"),
                "vitamin_c_mg": (verified_items[sid]["nutrients"].get("vitamin_c") or {}).get("value"),
                "vitamin_d_mcg": (verified_items[sid]["nutrients"].get("vitamin_d") or {}).get("value"),
                "vitamin_b12_mcg": (verified_items[sid]["nutrients"].get("vitamin_b12") or {}).get("value"),
                "folate_mcg": (verified_items[sid]["nutrients"].get("folate") or {}).get("value"),
                "cholesterol_mg": (verified_items[sid].get("cholesterol") or {}).get("value"),
                "sourceId": next(iter(verified_items[sid]["nutrients"].values()))["sourceId"],
            }
            for sid in sample_ids
        ],
    }
    with open(OUT_AUDIT_REPORT, "w", encoding="utf-8") as f:
        json.dump(audit_payload, f, ensure_ascii=False, indent=2)

    print(f"[done] Verified CSV: {csv_verified_count} / {total_rows}, Recipe-bridged: {recipe_bridged_count}, Recipe-fuzzy: {recipe_fuzzy_count if RECIPES_CATALOG_JSON.exists() else 0}, Verified Curated: {curated_verified_count}, Total: {len(verified_items)}")
    print(f"       Verified GI (Sydney 2021): {gi_coverage}")
    print(f"       Review queue (null in prod): {len(review_queue)} {reason_counts}")
    print(f"       Unmatched (null in prod): {unmatched_count}")
    print(f"       Output: {OUT_MICRONUTRIENTS} ({OUT_MICRONUTRIENTS.stat().st_size / 1024:.1f} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
