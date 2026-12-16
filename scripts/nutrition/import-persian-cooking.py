#!/usr/bin/env python3
"""
Import verified Persian recipes from `mainkilora/Persian_Cooking` (MIT License)
into `api/modules/recipes/recipes-catalog.json`, preserving hand-curated recipes
from `api/modules/recipes/recipes-curated.json`.

Guarantees:
- Converts Persian quantities, fractions, and kitchen units using `food_units.csv` + standard tables.
- Maps ingredients preferentially to verified micronutrient-rich `foodId`s in `food_micronutrients.json`,
  falling back to exact normalized `foods.csv` matches.
- Separates zero/trace "به مقدار لازم" seasonings into `seasoningsFa` for display without skewing coverage.
- Enforces strict quality gates (>=2 resolved ingredients, >=85% resolution rate, 35..1600 kcal/serving).
- Deduplicates by normalized title.
"""

import csv
import html
import json
import re
import sys
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TRAIN_CSV = ROOT / ".scratch" / "persian-cooking" / "train.csv"
REPORT_JSON = ROOT / ".scratch" / "persian-cooking" / "import-report.json"

FOODS_CSV = ROOT / "api" / "modules" / "calories" / "data" / "foods.csv"
UNITS_CSV = ROOT / "api" / "modules" / "calories" / "data" / "food_units.csv"
MICRO_JSON = ROOT / "api" / "modules" / "calories" / "data" / "food_micronutrients.json"
CURATED_RECIPES = ROOT / "api" / "modules" / "recipes" / "recipes-curated.json"
OUT_CATALOG = ROOT / "api" / "modules" / "recipes" / "recipes-catalog.json"

PERSIAN_DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")

VAGUE_QTY_RE = re.compile(
    r"(به مقدار لازم|به میزان لازم|مقدار کافی|به اندازه کافی|مقداری|کمی|اندکی|دلخواه|به دلخواه|لازم|بمقدار لازم|قدری|تعداد لازم)"
)

SEASONING_RE = re.compile(
    r"^(نمک|فلفل|زردچوبه|ادویه|وانیل|بکینگ پودر|بیکینگ پودر|جوش شیرین|زعفران|آب|اب|"
    r"برگ بو|پودر سیر|پودر پیاز|دارچین|هل|زیره|آویشن|اویشن|پاپریکا|سماق|رزماری|پونه|"
    r"گلپر|مرزه|میخک|جوز هندی|تخم گشنیز|رنگ خوراکی|اسانس|نعناع خشک|نعنا خشک|شوید خشک|"
    r"جعفری خشک|گشنیز خشک|ریحان خشک|فلفل سیاه|فلفل قرمز|فلفل سفید|کاری|پودر کاری|"
    r"پودر زنجبیل|گلاب|عرق هل|پودر هل|پودر دارچین|تخم شربتی|خاکشیر|کنجد برای تزیین|"
    r"نمک و فلفل|نمک فلفل|ادویه کاری|ادویه پلویی|ادویه خورشتی|چوب دارچین|لیمو عمانی)"
)

# Common Persian cooking ingredient -> canonical alias in our verified glossary / foods.csv
COOKING_ALIAS_TO_CANONICAL = {
    "پیاز": "پیاز خام",
    "پیاز متوسط": "پیاز خام",
    "پیاز بزرگ": "پیاز خام",
    "پیاز کوچک": "پیاز خام",
    "تخم مرغ": "تخم مرغ خام",
    "زرده تخم مرغ": "زرده تخم مرغ خام",
    "سفیده تخم مرغ": "سفیده تخم مرغ خام",
    "شکر": "شکر سفید",
    "پودر شکر": "شکر سفید",
    "پودر قند": "شکر سفید",
    "کره": "کره محلی",
    "کره نرم": "کره محلی",
    "کره ذوب شده": "کره محلی",
    "روغن": "روغن آفتابگردان",
    "روغن مایع": "روغن آفتابگردان",
    "روغن سرخ کردنی": "روغن آفتابگردان",
    "روغن گیاهی": "روغن کلزا",
    "روغن زیتون": "روغن زیتون",
    "روغن کنجد": "روغن کنجد",
    "سیر": "سیر خام",
    "شیر": "شیر کم چرب",
    "شیر ولرم": "شیر کم چرب",
    "شیر گرم": "شیر کم چرب",
    "شیر پرچرب": "شیر پرچرب",
    "آرد": "آرد سفید",
    "ارد": "آرد سفید",
    "آرد گندم": "آرد سفید",
    "آرد قنادی": "آرد سفید",
    "آرد سفید": "آرد سفید",
    "آرد برنج": "آرد برنج",
    "آرد ذرت": "آرد ذرت",
    "آرد نخودچی": "آرد نخودچی",
    "آرد سوخاری": "آرد سفید",
    "نشاسته ذرت": "نشاسته ذرت",
    "سیب زمینی": "سیب زمینی خام",
    "سیب زمینی متوسط": "سیب زمینی خام",
    "سیب زمینی پخته": "سیب زمینی پخته",
    "برنج": "برنج سفید خام",
    "برنج ایرانی": "برنج سفید خام",
    "گوجه فرنگی": "گوجه فرنگی",
    "گوجه": "گوجه فرنگی",
    "رب گوجه فرنگی": "رب گوجه فرنگی",
    "رب گوجه": "رب گوجه فرنگی",
    "رب": "رب گوجه فرنگی",
    "گوشت چرخ کرده": "گوشت چرخ کرده خام",
    "گوشت خورشتی": "گوشت گوساله خام",
    "گوشت گوسفندی": "گوشت گوسفند خام",
    "گوشت گوساله": "گوشت گوساله خام",
    "سینه مرغ": "سینه مرغ خام",
    "فیله مرغ": "سینه مرغ خام",
    "مرغ": "سینه مرغ خام",
    "ران مرغ": "ران مرغ خام",
    "جعفری": "جعفری خام",
    "گشنیز": "گشنیز تازه",
    "شوید": "شوید تازه",
    "نعناع": "نعناع تازه",
    "نعنا": "نعناع تازه",
    "ریحان": "ریحان تازه",
    "تره": "تره خام",
    "پیازچه": "پیازچه خام",
    "اسفناج": "اسفناج خام",
    "آبلیمو": "آب لیمو ترش",
    "ابلیمو": "آب لیمو ترش",
    "آب لیمو": "آب لیمو ترش",
    "آب لیمو ترش": "آب لیمو ترش",
    "لیمو ترش": "لیمو ترش",
    "هویج": "هویج خام",
    "قارچ": "قارچ خام",
    "فلفل دلمه ای": "فلفل دلمه ای",
    "فلفل دلمه": "فلفل دلمه ای",
    "فلفل سبز": "فلفل سبز تند",
    "خامه": "خامه صبحانه",
    "خامه صبحانه": "خامه صبحانه",
    "خامه قنادی": "خامه زده شده",
    "ماست": "ماست کم چرب",
    "ماست چکیده": "ماست یونانی",
    "پنیر پیتزا": "پنیر موزارلا",
    "پنیر موزارلا": "پنیر موزارلا",
    "پنیر خامه ای": "پنیر خامه ای",
    "پنیر سفید": "پنیر فتا",
    "پنیر پارمسان": "پنیر پارمزان",
    "پنیر پارمزان": "پنیر پارمزان",
    "پنیر چدار": "پنیر چدار",
    "بادمجان": "بادمجان خام",
    "کدو سبز": "کدو سبز خام",
    "کدو": "کدو سبز خام",
    "کدو حلوایی": "کدو حلوایی خام",
    "کلم بروکلی": "کلم بروکلی خام",
    "کلم سفید": "کلم سفید خام",
    "کلم قرمز": "کلم قرمز خام",
    "گل کلم": "گل کلم خام",
    "خیار": "خیار",
    "کاهو": "کاهو خام",
    "کرفس": "کرفس خام",
    "لوبیا سبز": "لوبیا سبز خام",
    "نخود فرنگی": "نخود فرنگی خام",
    "ذرت": "ذرت پخته",
    "ذرت کنسروی": "ذرت پخته",
    "عدس": "عدس خام",
    "نخود": "نخود خام",
    "لوبیا قرمز": "لوبیا قرمز خام",
    "لوبیا چیتی": "لوبیا چیتی خام",
    "لوبیا سفید": "لوبیا سفید خام",
    "لپه": "لپه خام",
    "ماش": "ماش خام",
    "گردو": "گردو خام",
    "مغز گردو": "گردو خام",
    "بادام": "بادام خام",
    "پسته": "پسته خام",
    "فندق": "فندق خام",
    "بادام زمینی": "بادام زمینی خام",
    "کره بادام زمینی": "کره بادام زمینی",
    "کنجد": "کنجد خام",
    "کشمش": "کشمش",
    "خرما": "خرما",
    "عسل": "عسل",
    "پودر کاکائو": "پودر کاکائو",
    "شکلات تلخ": "شکلات تلخ",
    "موز": "موز",
    "توت فرنگی": "توت فرنگی",
    "سیب": "سیب خام",
    "پرتقال": "پرتقال",
    "آب پرتقال": "آب پرتقال",
    "انار": "انار",
    "کیوی": "کیوی",
    "آناناس": "آناناس",
    "انبه": "انبه",
    "هلو": "هلو",
    "آووکادو": "آووکادو",
    "پاستا": "ماکارونی خام",
    "ماکارونی": "ماکارونی خام",
    "اسپاگتی": "ماکارونی خام",
    "جو دوسر": "جو دوسر",
    "جو دوسر پرک": "جو دوسر پرک",
    "جو پرک": "جو پرک خام",
    "بلغور گندم": "بلغور گندم خام",
    "کینوا": "کینوا خام",
    "نان تست": "نان تست سفید",
    "نان باگت": "نان باگت",
    "نان لواش": "نان لواش",
    "تن ماهی": "کنسرو تن ماهی در روغن",
    "ماهی سالمون": "ماهی سالمون خام",
    "ماهی قزل آلا": "ماهی قزل آلا خام",
    "میگو": "میگو خام",
    "سس مایونز": "سس مایونز",
    "مایونز": "سس مایونز",
    "سس کچاپ": "سس کچاپ",
    "سس سویا": "سس سویا",
    "سس خردل": "سس خردل",
    "سرکه سیب": "سرکه سیب",
    "سرکه بالزامیک": "سرکه بالزامیک",
    "پودر نارگیل": "نارگیل خام",
    "زیتون": "زیتون",
    "زیتون سیاه": "زیتون سیاه",
    "بامیه": "بامیه خام",
    "شلغم": "شلغم خام",
    "لبو": "لبو پخته",
}

# Realistic per-piece gram weights for common Persian ingredients when `عدد` is used
PIECE_GRAMS_BY_KEYWORD = [
    ("تخم مرغ", 50),
    ("زرده تخم مرغ", 18),
    ("سفیده تخم مرغ", 32),
    ("سینه مرغ", 180),
    ("فیله مرغ", 60),
    ("ران مرغ", 140),
    ("پیاز", 110),
    ("پیازچه", 15),
    ("سیب زمینی", 150),
    ("گوجه", 120),
    ("خیار", 100),
    ("هویج", 70),
    ("بادمجان", 200),
    ("کدو", 180),
    ("فلفل دلمه", 120),
    ("فلفل سبز", 25),
    ("قارچ", 20),
    ("لیمو", 60),
    ("پرتقال", 140),
    ("سیب", 150),
    ("موز", 110),
    ("توت فرنگی", 15),
    ("خرما", 12),
    ("گردو", 5),
    ("بادام", 1.2),
    ("پسته", 1.0),
    ("سیر", 4),
    ("نان تست", 30),
    ("نان لواش", 35),
    ("نان باگت", 90),
    ("آووکادو", 150),
    ("کیوی", 75),
    ("هلو", 130),
    ("انار", 180),
]

LIQUID_KEYWORDS = ("شیر", "روغن", "آب", "اب", "سرکه", "سس", "خامه", "عسل", "شربت", "دوغ", "ماست")

WORD_NUMBERS = [
    (r"یک\s*و\s*نیم", 1.5),
    (r"دو\s*و\s*نیم", 2.5),
    (r"سه\s*و\s*نیم", 3.5),
    (r"چهار\s*و\s*نیم", 4.5),
    (r"یک\s*چهارم|ربع", 0.25),
    (r"سه\s*چهارم", 0.75),
    (r"یک\s*سوم", 0.33),
    (r"دو\s*سوم", 0.67),
    (r"نصف|نیم", 0.5),
    (r"\bیک\b", 1.0),
    (r"\bدو\b", 2.0),
    (r"\bسه\b", 3.0),
    (r"\bچهار\b", 4.0),
    (r"\bپنج\b", 5.0),
    (r"\bشش\b", 6.0),
    (r"\bهفت\b", 7.0),
    (r"\bهشت\b", 8.0),
    (r"\bنه\b", 9.0),
    (r"\bده\b", 10.0),
]


def normalize_persian(text: str) -> str:
    if not text:
        return ""
    s = html.unescape(str(text)).translate(PERSIAN_DIGITS).lower()
    s = re.sub(r"[\u200c\u200b\u200e\u200f]", " ", s)
    s = s.replace("ي", "ی").replace("ك", "ک")
    s = re.sub(r"[آأإ]", "ا", s)
    s = s.replace("ة", "ه")
    s = re.sub(r"[\u064b-\u065f]", "", s)
    s = re.sub(r"[()\[\]،,._/\\-]+", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def parse_number(qty_raw: str):
    s = html.unescape(qty_raw or "").translate(PERSIAN_DIGITS).strip()
    s = re.sub(r"[\u200c\u200b]", " ", s)
    if not s:
        return None

    # Mixed number: "1 و 1/2" or "1 1/2"
    m = re.search(r"(\d+)\s*(?:و|\s)\s*(\d+)\s*/\s*(\d+)", s)
    if m and int(m.group(3)) != 0:
        return int(m.group(1)) + int(m.group(2)) / int(m.group(3))

    # Simple fraction: "1/2"
    m = re.search(r"(\d+)\s*/\s*(\d+)", s)
    if m and int(m.group(2)) != 0:
        return int(m.group(1)) / int(m.group(2))

    # Range: "2 تا 3" or "2-3"
    m = re.search(r"(\d+(?:\.\d+)?)\s*(?:تا|-|الی)\s*(\d+(?:\.\d+)?)", s)
    if m:
        return (float(m.group(1)) + float(m.group(2))) / 2.0

    # Plain decimal/integer
    m = re.search(r"(\d+(?:\.\d+)?)", s)
    if m:
        return float(m.group(1))

    # Persian number words
    for pat, val in WORD_NUMBERS:
        if re.search(pat, s):
            return val
    return None


def estimate_piece_grams(norm_ing: str) -> float:
    for kw, g in PIECE_GRAMS_BY_KEYWORD:
        if normalize_persian(kw) in norm_ing:
            return float(g)
    return 80.0


def parse_grams(qty_raw: str, norm_ing: str, food_id: str, food_units: dict):
    s = html.unescape(qty_raw or "").translate(PERSIAN_DIGITS).strip()
    if not s or VAGUE_QTY_RE.search(s):
        return None

    num = parse_number(s)
    if num is None or num <= 0:
        return None

    # Direct weight/volume
    if re.search(r"کیلوگرم|کیلو|kg", s, re.I):
        return num * 1000.0
    if re.search(r"میلی\s*لیتر|میلی‌لیتر|سی\s*سی|ml", s, re.I):
        return num
    if re.search(r"لیتر|liter", s, re.I):
        return num * 1000.0
    if re.search(r"گرم|gr|gm|\bg\b", s, re.I):
        return num

    is_liquid = any(normalize_persian(k) in norm_ing for k in LIQUID_KEYWORDS)
    unit_map = food_units.get(food_id) or {}

    if re.search(r"قاشق\s*غذا\s*خوری|قاشق\s*سوپ\s*خوری|ق\s*غ", s):
        g = unit_map.get("قاشق غذاخوری") or (14.0 if not is_liquid else 15.0)
        return num * g
    if re.search(r"قاشق\s*مربا\s*خوری|ق\s*م", s):
        g = unit_map.get("قاشق مرباخوری") or 8.0
        return num * g
    if re.search(r"قاشق\s*چای\s*خوری|ق\s*چ", s):
        g = unit_map.get("قاشق چایخوری") or 4.5
        return num * g
    if re.search(r"پیمانه|لیوان", s):
        g = unit_map.get("لیوان") or (240.0 if is_liquid else 150.0)
        return num * g
    if re.search(r"فنجان", s):
        g = unit_map.get("فنجان") or (150.0 if is_liquid else 110.0)
        return num * g
    if re.search(r"استکان", s):
        g = unit_map.get("استکان") or 100.0
        return num * g
    if re.search(r"حبه", s):
        return num * 4.0
    if re.search(r"دسته", s):
        return num * 40.0
    if re.search(r"ساقه|شاخه", s):
        return num * 25.0
    if re.search(r"برگ", s):
        return num * 5.0
    if re.search(r"بسته", s):
        return num * 150.0
    if re.search(r"برش|ورق|تکه|اسلایس", s):
        return num * 30.0
    if re.search(r"عدد|دانه", s):
        g = unit_map.get("عدد")
        if g and 1 <= g <= 500:
            return num * g
        return num * estimate_piece_grams(norm_ing)

    return None


def map_category(cat: str, subcat: str, meal: str, name: str) -> tuple[str, str]:
    specific = f"{subcat} {name}"
    full = f"{cat} {subcat} {meal} {name}"
    if any(k in specific for k in ("نوشیدنی", "شیک", "اسموتی", "چای", "قهوه", "دمنوش", "شربت", "موهیتو", "لاته", "کاپوچینو")):
        return ("snack_shake", "🥤")
    if any(k in specific for k in ("سالاد", "بورانی")):
        return ("salad", "🥗")
    if any(k in specific for k in ("کوکو", "کتلت", "شامی", "فلافل", "ناگت")):
        return ("kuku_kotlet", "🍳")
    if any(k in specific for k in ("کباب", "جوجه", "گریل", "استیک", "شیشلیک", "بریان", "تنوری")):
        return ("grill", "🍢")
    if any(k in specific for k in ("پلو", "چلو", "ته‌چین", "ته چین", "دمپختک", "بریانی", "کلم پلو", "عدس پلو", "لوبیا پلو", "زرشک پلو", "سبزی پلو", "استامبولی")):
        return ("rice", "🍚")
    if any(k in specific for k in ("خورش", "خورشت", "قورمه", "قیمه", "فسنجان", "فسنجون")):
        return ("stew", "🥘")
    if any(k in specific for k in ("آش", "سوپ", "حلیم", "آبگوشت", "اشکنه", "عدسی", "خوراک", "دیزی", "یتیمچه", "میرزاقاسمی", "کشک بادمجان")):
        return ("soup_stew", "🍲")
    if any(k in full for k in ("صبحانه", "املت", "اوتمیل", "پنکیک", "وافل", "تست")):
        return ("breakfast", "🍳")
    if any(k in full for k in ("رژیم", "سلامت", "پروتئین", "فیتنس", "کم کالری", "رژیمی")):
        return ("fitness", "💪")
    if any(k in full for k in ("کیک", "شیرینی", "دسر", "کوکی", "تارت", "پای", "میان‌وعده", "عصرانه", "حلوا", "بستنی", "ژله", "پودینگ")):
        return ("snack_shake", "🍰")
    return ("soup_stew", "🍲")


def map_difficulty(skill: str) -> str:
    s = (skill or "").strip()
    if "حرفه" in s or "سخت" in s:
        return "hard"
    if "متوسط" in s:
        return "medium"
    return "easy"


def detect_allergens_and_tags(ing_names: list[str], total_minutes: int, per_serv_kcal: float, per_serv_prot: float, per_serv_carbs: float):
    joined = " ".join(ing_names)
    allergens = []
    if re.search(r"شیر|ماست|پنیر|خامه|کره|کشک|دوغ", joined):
        allergens.append("dairy")
    if re.search(r"آرد|ارد|نان|پاستا|ماکارونی|اسپاگتی|لازانیا|گندم|جو\b|رشته", joined):
        allergens.append("gluten")
    if re.search(r"تخم مرغ|زرده|سفیده", joined):
        allergens.append("eggs")
    if re.search(r"گردو|بادام(?! زمینی)|پسته|فندق|بادام هندی|ماکادمیا", joined):
        allergens.append("nuts")
    if re.search(r"بادام زمینی", joined):
        allergens.append("peanuts")
    if re.search(r"ماهی|سالمون|قزل|تن ماهی|ساردین|تیلاپیا|کاد", joined):
        allergens.append("fish")
    if re.search(r"میگو|خرچنگ|کالاماری", joined):
        allergens.append("shellfish")
    if re.search(r"سویا|توفو|ادامامه", joined):
        allergens.append("soy")
    if re.search(r"کنجد|ارده", joined):
        allergens.append("sesame")

    has_meat = bool(re.search(r"گوشت|مرغ|بوقلمون|ماهی|میگو|سالمون|قزل|تن ماهی|کالباس|سوسیس|ژامبون|جگر|بلدرچین|اردک|شترمرغ", joined))

    tags = []
    if per_serv_prot >= 20 or (per_serv_kcal > 0 and (per_serv_prot * 4) / per_serv_kcal >= 0.25):
        tags.append("high_protein")
    if per_serv_kcal > 0 and per_serv_carbs <= 20:
        tags.append("low_carb")
    if not has_meat:
        tags.append("vegetarian")
        if "dairy" not in allergens and "eggs" not in allergens and "عسل" not in joined:
            tags.append("vegan")
    if "gluten" not in allergens:
        tags.append("gluten_free")
    if "dairy" not in allergens:
        tags.append("dairy_free")
    if 0 < total_minutes <= 20:
        tags.append("quick")

    return allergens, tags


def main() -> int:
    TRAIN_CSV.parent.mkdir(parents=True, exist_ok=True)
    if not TRAIN_CSV.exists():
        print("[download] Downloading mainkilora/Persian_Cooking train.csv ...")
        urllib.request.urlretrieve(
            "https://huggingface.co/datasets/mainkilora/Persian_Cooking/resolve/main/train.csv",
            TRAIN_CSV,
        )

    # Load verified micronutrient IDs + foods.csv + food_units.csv
    micro_ids = set(json.load(open(MICRO_JSON, encoding="utf-8"))["items"].keys())
    foods_by_norm = {}
    foods_by_id = {}
    with open(FOODS_CSV, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            rid = r["id"].strip()
            name = r["name"].strip()
            norm = normalize_persian(name)
            kcal = float(r.get("calories") or 0)
            prot = float(r.get("protein") or 0)
            carbs = float(r.get("carbs") or 0)
            rec = {"id": rid, "name": name, "kcal": kcal, "protein": prot, "carbs": carbs, "hasMicro": rid in micro_ids}
            foods_by_id[rid] = rec
            # Prefer verified micronutrient items when multiple foods share normalized name
            prev = foods_by_norm.get(norm)
            if prev is None or (rec["hasMicro"] and not prev["hasMicro"]):
                foods_by_norm[norm] = rec

    food_units = {}
    with open(UNITS_CSV, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            fid = r["food_id"].strip()
            uname = r["name"].strip()
            try:
                g = float(r["multiplier"]) * 100.0
            except ValueError:
                continue
            if g > 0:
                food_units.setdefault(fid, {})[uname] = g

    # Pre-normalize alias map
    norm_alias_map = {normalize_persian(k): normalize_persian(v) for k, v in COOKING_ALIAS_TO_CANONICAL.items()}

    def resolve_food(raw_ing: str):
        norm = normalize_persian(raw_ing)
        if not norm:
            return None
        # 1. Curated cooking alias -> verified food
        mapped = norm_alias_map.get(norm)
        if mapped and mapped in foods_by_norm:
            return foods_by_norm[mapped]
        # 2. Direct exact match in foods.csv
        if norm in foods_by_norm:
            return foods_by_norm[norm]
        # 3. Strip parentheticals & retry
        if "(" in raw_ing:
            no_paren = normalize_persian(re.sub(r"\([^)]*\)", " ", raw_ing))
            mapped2 = norm_alias_map.get(no_paren)
            if mapped2 and mapped2 in foods_by_norm:
                return foods_by_norm[mapped2]
            if no_paren in foods_by_norm:
                return foods_by_norm[no_paren]
        return None

    # Load hand-curated recipes first
    curated = json.load(open(CURATED_RECIPES, encoding="utf-8"))
    seen_titles = {normalize_persian(r["titleFa"]) for r in curated}

    imported = []
    reject_reasons = Counter()
    total_rows = 0
    total_micro_ings = 0
    total_resolved_ings = 0

    with open(TRAIN_CSV, encoding="utf-8-sig", newline="") as f:
        for idx, row in enumerate(csv.DictReader(f)):
            total_rows += 1
            cat_raw = (row.get("cat") or "").strip()
            if cat_raw in ("مقالات", "تزئینات غذا", "آموزش آشپزی تصویری"):
                reject_reasons["non_recipe_category"] += 1
                continue

            name = html.unescape((row.get("name") or "").strip())
            norm_title = normalize_persian(name)
            if len(name) < 3 or norm_title in seen_titles:
                reject_reasons["duplicate_or_empty_title"] += 1
                continue

            table_html = row.get("table") or ""
            pairs = re.findall(r"<th>(.*?)</th>\s*<td>(.*?)</td>", table_html, re.S)
            if len(pairs) < 2:
                reject_reasons["too_few_rows"] += 1
                continue

            servings_raw = row.get("suitable_for") or "2"
            try:
                servings = max(1, min(20, int(float(servings_raw))))
            except ValueError:
                servings = 2

            ingredients = []
            seasonings = []
            quantified_total = 0
            quantified_resolved = 0

            for th, td in pairs:
                ing_clean = html.unescape(re.sub(r"<[^>]+>", " ", th)).strip()
                qty_clean = html.unescape(re.sub(r"<[^>]+>", " ", td)).strip()
                norm_ing = normalize_persian(ing_clean)
                if not norm_ing:
                    continue

                is_seasoning = bool(SEASONING_RE.search(norm_ing))
                is_vague = bool(VAGUE_QTY_RE.search(qty_clean)) or not qty_clean

                if is_seasoning and (is_vague or "قاشق چای" in qty_clean or "پنس" in qty_clean or "نوک" in qty_clean):
                    seasonings.append(f"{ing_clean} ({qty_clean})" if qty_clean else ing_clean)
                    continue

                if is_vague:
                    # Non-seasoning ingredient with vague quantity -> keep as seasoning note if tiny/water, else unresolved
                    if re.search(r"آب|اب|زعفران|یخ|گلاب", norm_ing):
                        seasonings.append(f"{ing_clean} ({qty_clean})")
                    else:
                        quantified_total += 1
                    continue

                quantified_total += 1
                food = resolve_food(ing_clean)
                if not food:
                    continue

                grams = parse_grams(qty_clean, norm_ing, food["id"], food_units)
                if grams is None or grams <= 0 or grams > 5000:
                    continue

                quantified_resolved += 1
                ingredients.append({
                    "foodId": food["id"],
                    "grams": round(grams, 1),
                    "labelFa": ing_clean,
                    "noteFa": qty_clean,
                    "_kcal": food["kcal"] * (grams / 100.0),
                    "_prot": food["protein"] * (grams / 100.0),
                    "_carbs": food["carbs"] * (grams / 100.0),
                    "_hasMicro": food["hasMicro"],
                })

            if quantified_resolved < 2:
                reject_reasons["too_few_resolved_ingredients"] += 1
                continue
            if quantified_total > 0 and (quantified_resolved / quantified_total) < 0.85:
                reject_reasons["low_ingredient_resolution"] += 1
                continue

            batch_kcal = sum(i["_kcal"] for i in ingredients)
            batch_prot = sum(i["_prot"] for i in ingredients)
            batch_carbs = sum(i["_carbs"] for i in ingredients)
            per_serv_kcal = batch_kcal / servings
            per_serv_prot = batch_prot / servings
            per_serv_carbs = batch_carbs / servings

            if per_serv_kcal < 35 or per_serv_kcal > 1600:
                reject_reasons["kcal_out_of_sanity_bounds"] += 1
                continue

            try:
                prep_min = max(0, min(300, int(float(row.get("preparation_time") or 0))))
            except ValueError:
                prep_min = 0
            try:
                cook_min = max(0, min(600, int(float(row.get("cooking_time") or 0))))
            except ValueError:
                cook_min = 0

            subcat_raw = (row.get("subcat") or "").strip()
            meal_raw = (row.get("meal") or "").strip()
            method_raw = (row.get("cooking_method") or "").strip()
            cat_id, icon = map_category(cat_raw, subcat_raw, meal_raw, name)
            allergens, diet_tags = detect_allergens_and_tags(
                [i["labelFa"] for i in ingredients],
                prep_min + cook_min,
                per_serv_kcal,
                per_serv_prot,
                per_serv_carbs,
            )

            for i in ingredients:
                total_resolved_ings += 1
                if i["_hasMicro"]:
                    total_micro_ings += 1

            clean_ings = [
                {"foodId": i["foodId"], "grams": i["grams"], "labelFa": i["labelFa"], "noteFa": i["noteFa"]}
                for i in ingredients
            ]

            seen_titles.add(norm_title)
            imported.append({
                "id": f"pc_{idx + 1}",
                "titleFa": name,
                "titleEn": None,
                "descriptionFa": f"{subcat_raw or cat_raw}" + (f" · روش پخت: {method_raw}" if method_raw else ""),
                "category": cat_id,
                "subcatFa": subcat_raw or None,
                "mealFa": meal_raw or None,
                "cookingMethodFa": method_raw or None,
                "source": "persian_cooking_mit",
                "icon": icon,
                "image": None,
                "servings": servings,
                "yieldFactor": 1.0,
                "prepMinutes": prep_min,
                "cookMinutes": cook_min,
                "difficulty": map_difficulty(row.get("cook_skill")),
                "dietTags": diet_tags,
                "allergens": allergens,
                "ingredients": clean_ings,
                "seasoningsFa": seasonings,
                "stepsFa": [],
            })

    merged = curated + imported
    with open(OUT_CATALOG, "w", encoding="utf-8") as f:
        json.dump(merged, f, ensure_ascii=False, separators=(",", ":"))

    cat_dist = Counter(r["category"] for r in merged)
    report = {
        "totalSourceRows": total_rows,
        "curatedPreserved": len(curated),
        "importedValid": len(imported),
        "totalCatalogRecipes": len(merged),
        "categoryDistribution": dict(cat_dist),
        "importedIngredientMicroCoverageRatio": round(total_micro_ings / max(1, total_resolved_ings), 3),
        "rejectReasons": dict(reject_reasons),
        "catalogFileSizeKB": round(OUT_CATALOG.stat().st_size / 1024, 1),
    }
    with open(REPORT_JSON, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
