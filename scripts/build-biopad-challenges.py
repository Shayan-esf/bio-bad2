"""Build the two official challenge programmes from their reviewed content files."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
docs = root / 'docs' / 'چالش ها'
sources = [next(docs.glob(f'چالش {n} از ۷*.md')) for n in '۱۲۳۴۵۶۷'] + [next(docs.glob(f'چالش {n} از ۸*.md')) for n in '۱۲۳۴']
sources += [next(docs.glob(f'چالش {n} از ۸*.md')) for n in '۵۶۷۸']
digits = str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789')
catalog = {}
# The IDs are from the built-in exercise catalogue, in the order the source
# movements appear. Where the exact variant is absent, use a named alternative.
bank_ids = '''4395 3411 4420 6541 0659 2471 4287 1983 0789 5895 4580 9653 3253 6002 1241 3238 0274 0945 1810 9977 4420 3502 3948 1581 1373 2471 1059 1377 9977 3905 1167 0493 3436 3403 4506 7553 1980 5895 4420 3905 4438 4287 4420 1798 5895 7294 0274 0006 0276 0463 1362 1810 6002 2471 0459 1491 9977 9653 6211 0133 0006 0687 0945 1362 3905 5159 0630 4580 4420 7294 6002 2471 1491'''.split()
substitutions = {
    14: ('ضربه پنجه خوابیده', 'زانوها را خم نگه دار و به‌آرامی پنجه را به زمین نزدیک کن.'),
    29: ('تنفس آرام خوابیده', 'روی زمین دراز بکش و آرام نفس بکش.'),
    34: ('بالا آوردن دست‌ها به شکل Y ایستاده', 'دست‌ها را با کنترل به شکل Y بالا ببر.'),
    38: ('تنفس آرام نشسته', 'دست‌ها را رها کن و آرام نفس بکش.'),
    39: ('قدم زدن درجا', 'آرام درجا قدم بزن و دست‌ها را طبیعی حرکت بده.'),
    40: ('دایره زدن با دست‌ها', 'دست‌ها را با دامنه راحت به جلو و عقب بچرخان.'),
    42: ('بالا آوردن زانو ایستاده', 'در حالت ایستاده زانوها را به‌آرامی و متناوب بالا بیاور.'),
    63: ('حرکت کودک', 'دست‌ها را به جلو بکش و آرام نفس بکش.'),
    65: ('دایره زدن با دست‌ها', 'دست‌ها را با دامنه راحت به جلو و عقب بچرخان.'),
    69: ('قدم زدن درجا', 'آرام درجا قدم بزن و دست‌ها را طبیعی حرکت بده.'),
}
extra_bank = {
    'گام به بغل آرام (Side Steps)': '4436', 'پل باسن خوابیده (Glute Bridge)': '2471',
    'حرکت صدف خوابیده به پهلو (Clamshell)': '4870', 'کیک‌بک باسن چهار دست و پا (Donkey Kicks)': '3034',
    'فایر هایدرنت (باز کردن زانو به بغل)': '0790', 'کشش عدد ۴ خوابیده (Figure-4)': '1056',
    'درجا زدن آرام با زانوی نیمه‌بالا': '4420', 'اسکوات نیمه آهسته': '10914',
    'چرخش مچ پا و کشش پویا': '1368', 'اسکوات وزن بدن استاندارد': '3948',
    'اسکوات سومو (پا باز)': '1064', 'لانج به عقب کنترل‌شده': '1581',
    'نشستن به دیوار (Wall Sit)': '0734', 'کشش پروانه نشسته (داخل ران)': '1169',
    'صبح‌به‌خیر بدون وزنه (Good Morning)': '5555', 'پل باسن آرام و پیوسته': '2471',
    'تاب دادن پا به جلو (تکیه به دیوار)': '3502', 'ددلیفت رومانیایی بدون وزنه (لولای لگن)': '5555',
    'پل باسن با پاشنه جلوتر (تمرکز پشت ران)': '8358', 'راه رفتن در حالت پل باسن (Bridge March)': '3561',
    'بالا آوردن پا به بغل خوابیده': '4051', 'کشش پشت ران نشسته (یک پا صاف)': '0692',
    'کشش عدد ۴ خوابیده': '1056', 'چرخش لگن و اسکوات سبک': '10914', 'گام به بغل آرام': '4436',
    'لانج به بغل (Side Lunge)': '2972', 'کیک‌بک باسن چهار دست و پا': '3034',
    'کشش پشت ران ایستاده یا نشسته': '0789',
}
extra_substitutions = {
    'فایر هایدرنت (باز کردن زانو به بغل)': ('باز کردن زانوی خم به بغل در حالت ایستاده', 'با تکیه به صندلی محکم زانو را آرام به بغل باز کن.'),
    'چرخش لگن و اسکوات سبک': ('اسکوات نیمه آهسته', 'اسکوات کوتاه و کنترل‌شده انجام بده.'),
}
bank_names = {'4438':'پروانه بدون پرش', '3672':'گام به جلو و عقب', '5904':'حرکت نخ و سوزن',
              '4580':'گربه-گاو', '1053':'کشش خم‌کننده ران', '1056':'کشش باسن خوابیده',
              '0951':'اسکوات استراحتی', '5917':'حرکت نوزاد شاد', '0692':'کشش پشت ران نشسته',
              '1798':'کشش کل بدن خوابیده', '1491':'چرخش خوابیده ستون فقرات',
              '4633':'بزرگ‌ترین کشش دنیا', '4601':'کشش کتاب باز', '5889':'آرام‌سازی خوابیده'}

def text_field(s, name):
    m = re.search(r'\*\*' + re.escape(name) + r':\*\*\s*(.+)', s)
    return m.group(1).strip() if m else ''

def section(s, title):
    m = re.search(r'^### ' + re.escape(title) + r'\s*\n(.*?)(?=\n### |\n## |\Z)', s, re.M | re.S)
    return m.group(1).strip() if m else ''

def bullet_list(s):
    return [re.sub(r'^[-*]\s+', '', x).strip() for x in s.splitlines() if re.match(r'^[-*]\s+', x)]

def exercise(row):
    cols = [x.strip() for x in row.strip().strip('|').split('|')]
    if len(cols) < 6 or not cols[0].translate(digits).isdigit(): return None
    name, dose, side, note = cols[2:6]
    key = name.strip()
    given_id = cols[1].strip('` ')
    if given_id.isdigit() or key in extra_bank:
        replacement = extra_substitutions.get(key)
        if given_id in bank_names and name in {'حرکت ورزشی', 'حرکت', 'کشش', 'چرخش', 'کشش خوابیده', 'کشش روی زانو', 'کشش نشسته تک‌پا'}:
            name = bank_names[given_id]
        value = int(re.search(r'\d+', dose.translate(digits)).group())
        each_side = 'هر سمت' in side
        if key == 'تاب دادن پا به جلو (تکیه به دیوار)': value = 30
        is_time = 'تکرار' not in dose
        return {'exId': given_id if given_id.isdigit() else extra_bank[key],
                'name': replacement[0] if replacement else name, 'type': 'time' if is_time else 'reps',
                'timeSec' if is_time else 'reps': value * (2 if each_side else 1),
                'perSide': each_side, 'cue': replacement[1] if replacement else note,
                'alternative': cols[6] if len(cols) > 6 and not replacement else ''}
    if key not in catalog:
        number = len(catalog) + 1
        replacement = substitutions.get(number)
        catalog[key] = {'id': bank_ids[number - 1], 'name': replacement[0] if replacement else name,
                        'cue': replacement[1] if replacement else note, 'legacy': f'bp_ch_{number:03}', 'substituted': bool(replacement)}
    count = re.search(r'\d+', dose.translate(digits))
    if not count: raise ValueError(f'No dose: {row}')
    value = int(count.group())
    each_side = 'هر سمت' in side
    is_time = 'تکرار' not in dose
    # The workout engine has a single target, so each-side targets are recorded as totals.
    total = value * (2 if each_side else 1)
    return {'exId': catalog[key]['id'], 'name': catalog[key]['name'], 'type': 'time' if is_time else 'reps',
            'timeSec' if is_time else 'reps': total, 'perSide': each_side,
            'cue': catalog[key]['cue'], 'alternative': cols[6] if len(cols) > 6 and not catalog[key]['substituted'] else ''}

def make_challenge(path, idx):
    s = path.read_text(encoding='utf-8')
    plan = s.split('## ۴. مشخصات جلسات', 1)[1].split('## ۵.', 1)[0]
    sessions = {}
    for m in re.finditer(r'^### جلسه ([A-F]):\s*(.*?)\n(.*?)(?=^### جلسه |\Z)', plan, re.M | re.S):
        key, title, body = m.groups()
        blocks = re.split(r'^#### (گرم‌کردن|تمرین اصلی|سردکردن)[^\n]*\n', body, flags=re.M)
        groups = {}
        for i in range(1, len(blocks), 2):
            groups[blocks[i]] = [x for x in (exercise(line) for line in blocks[i+1].splitlines() if line.startswith('|')) if x]
        sessions[key] = {'title': title, 'targetMuscles': text_field(body, 'عضلات یا الگوهای حرکتی هدف'),
                         'note': text_field(body, 'نکته روز برای کاربر'),
                         'baseRounds': int(re.search(r'\d+', (text_field(body, 'تعداد دور بخش اصلی') or text_field(body, 'تعداد ست بخش اصلی')).translate(digits)).group()),
                         'baseRest': int((re.search(r'\d+', (text_field(body, 'استراحت بین دورها') or text_field(body, 'استراحت بین ست‌ها')).translate(digits)) or re.match(r'0', '0')).group()),
                         'warmupExercises': groups['گرم‌کردن'], 'exercises': groups['تمرین اصلی'],
                         'cooldownExercises': groups['سردکردن']}
    days = []
    cal = s.split('## ۳. تقویم کامل ۳۰ روزه', 1)[1].split('## ۴.', 1)[0]
    for line in cal.splitlines():
        cells = [x.strip() for x in line.strip().strip('|').split('|')]
        if len(cells) < 5 or not cells[0].translate(digits).isdigit(): continue
        n = int(cells[0].translate(digits)); kind, key = cells[1:3]
        if kind != 'تمرین':
            recovery = []
            if idx >= 11 and 'ریکاوری' in kind:
                recovery = [
                    {'exId': '2258', 'name': 'پیاده‌روی آرام', 'type': 'time', 'timeSec': 900, 'cue': '۱۵ دقیقه با شدت سبک و قابل مکالمه راه برو.'},
                    {'exId': '0945', 'name': 'حرکت کودک (یوگا)', 'type': 'time', 'timeSec': 60, 'cue': 'آرام نفس بکش و بدون فشار در وضعیت بمان.'},
                    {'exId': '0789', 'name': 'کشش پشت ران', 'type': 'time', 'timeSec': 60, 'perSide': True, 'cue': 'هر سمت را ۳۰ ثانیه، بدون درد نگه دار.'},
                    {'exId': '1271', 'name': 'کشش سینه و سرشانه', 'type': 'time', 'timeSec': 60, 'cue': 'کشش ملایم باشد و تنفس را نگه ندار.'},
                ]
            days.append({'title': kind, 'rest': True, 'restKind': 'recovery' if 'ریکاوری' in kind else 'rest', 'note': cells[4], 'exercises': recovery})
            continue
        if idx >= 7: key = key.strip('`')[0]
        base = sessions[key]
        phase = 1 if n <= 7 else 2 if n <= 14 else 3 if n <= 21 else 4
        exercises = []
        for item in base['exercises']:
            ex = dict(item)
            if idx >= 7:
                ex['setCount'] = 3
                if phase == 2:
                    if idx < 11:
                        prop = 'timeSec' if ex['type'] == 'time' else 'reps'
                        ex[prop] += (5 if ex['type'] == 'time' else 2) * (2 if ex['perSide'] else 1)
                if phase == 3:
                    bonus = ({'A':['2267','0576'], 'B':['1760','0289'], 'C':['0739','0314']} if idx == 7 else {'A':['4742','5121'], 'B':['0739','1760'], 'C':['1459','0599'], 'D':['1060','2267']} if idx == 9 else {'A':['0025','0027'], 'B':['0043','1459'], 'C':['0405','0861'], 'D':['0085','1060']} if idx == 10 else {'A':['0289','0314'], 'B':['1760','1459'], 'C':['0292','0293'], 'D':['5121','0327']})
                    if ex['exId'] in bonus[key]: ex['setCount'] = 4
            elif idx == 4 and phase == 3:
                ex['timeSec'] = (120 if key == 'F' else 90) if ex['perSide'] else (75 if key == 'F' else 60)
            elif idx in (3, 5) and phase in (2, 4):
                ex['timeSec'] = 50 if idx == 3 else 45
            elif idx == 4 and phase in (2, 4):
                ex['timeSec'] += 10 * (2 if ex['perSide'] else 1)
            elif phase in (2, 4) and idx < 11:
                prop = 'timeSec' if ex['type'] == 'time' else 'reps'
                ex[prop] += (5 if ex['type'] == 'time' else 2) * (2 if ex['perSide'] else 1)
            exercises.append(ex)
        if idx == 2 and key == 'D' and phase in (2, 4): exercises[-1]['reps'] = 20
        if idx == 3 and key == 'E' and phase == 3:
            for ex in exercises: ex['timeSec'] = 35
        if idx == 6 and phase in (2, 4):
            stage2 = {'A':[17,12,17,14,45], 'B':[24,12,14,14,50], 'C':[17,12,17,45,16], 'D':[24,12,24,16,45]}[key]
            for ex, value in zip(exercises, stage2): ex['timeSec' if ex['type']=='time' else 'reps'] = value
        if idx >= 11:
            for position, ex in enumerate(exercises):
                original = base['exercises'][position]
                ex['setCount'] = 3
                if phase == 2:
                    if idx == 11 and position < 3:
                        ex['reps'] += 2 * (2 if ex['perSide'] else 1)
                    elif idx == 12 and position < 2:
                        ex['cue'] = (ex.get('cue', '') + ' اگر همه تکرارها با فرم درست و ۱ تا ۲ تکرار ذخیره انجام شد، وزنه حرکت اصلی را ۲٫۵ تا ۵ کیلوگرم افزایش بده؛ در غیر این صورت وزنه را ثابت نگه دار.').strip()
                    elif idx in (13, 14):
                        field = 'timeSec' if ex['type'] == 'time' else 'reps'
                        ex[field] += (5 if ex['type'] == 'time' else 2) * (2 if ex['perSide'] else 1)
                elif phase == 3 and position < 2:
                    ex['setCount'] = 4
                elif phase == 4:
                    ex['cue'] = (ex.get('cue', '') + ' فاز پایین‌رفتن وزنه را ۲ تا ۳ ثانیه کنترل کن؛ وزنه مرحله اوج را فقط در صورت حفظ فرم به‌کار ببر.').strip()
                ex['restSec'] = 45 if idx == 13 else 120 if position < 2 and (idx == 12 or key == 'C') else 75 if idx == 14 and position < 2 else 90 if idx == 11 and position < 2 else 60
            if idx == 11 and phase == 2:
                base['note'] += ' در حرکت‌های اصلی، اگر فرم کامل ماند ۲ تکرار به هر ست اضافه کن.'
            if idx == 12 and phase == 3:
                base['note'] += ' برای دو حرکت اصلی امروز ۴ ست اجرا کن؛ سایر حرکات ۳ ست باقی می‌مانند.'
            if phase == 4:
                base['note'] += ' در همه تکرارها فاز پایین‌رفتن را ۲ تا ۳ ثانیه کنترل کن.'
        rounds = base['baseRounds'] if idx in (4,7,8,9,10) else base['baseRounds'] + (1 if phase == 3 else 0)
        rest_move = (10 if phase == 4 else 15) if idx == 3 else (20 if phase == 1 else 15) if idx == 5 else 15 if idx in (1,2,4) or phase == 3 else 20
        rest_round = base['baseRest'] if phase == 1 or idx == 4 or (idx == 5 and phase == 2) or (idx == 6 and phase in (2,3)) else 45
        if idx >= 7: rest_move, rest_round = 60, base['baseRest']
        days.append({**base, 'exercises': exercises, 'rounds': rounds,
                     **({'layout': 'sets'} if idx >= 7 else {}),
                     'restBetweenExercises': rest_move,
                     'restBetweenRounds': rest_round,
                     'note': base['note'] + ((' پایین آوردن وزنه را دو ثانیه کنترل کن.' if idx >= 7 else ' با مکث کنترل‌شده دو ثانیه‌ای حرکت کن.' if idx in (2, 6) else ' در حرکات تکراری مکث کنترل‌شده داشته باش.') if phase == 4 else '')})
    assert len(days) == 30 and sum(not d.get('rest') for d in days) == [22,22,17,22,26,22,17,13,17,17,17,26,17,17,17][idx]
    intro = section(s, 'معرفی کوتاه')
    outcome = section(s, 'نتیجه مورد انتظار در پایان چالش')
    faqs = [{'q': q.strip(), 'a': a.strip()} for q, a in re.findall(r'\*\*سؤال \d+:\s*(.*?)\*\*\s*\nپاسخ:\s*([^\n]+)', s)]
    faqs = [f for f in faqs if 'نیازمند تصمیم' not in f['a']]
    phases = []
    for phase in re.finditer(r'^#### مرحله [^:]+:\s*روزهای\s*([^—]+)—\s*(.*?)\n(.*?)(?=^#### |^### |^## |\Z)', s, re.M | re.S):
        phases.append({'title': phase.group(2).strip(), 'desc': text_field(phase.group(3), 'هدف'), 'range': phase.group(1).strip()})
    if idx >= 11:
        configs = [
            ('gym_ppl_intermediate_30', 'hypertrophy', 'عضله‌سازی و تناسب', 'متوسط', 6, 45, 26, 'سیستم تخصصی PPL (۶ روزه)', 'purple', '#7c3aed', 'باشگاه مجهز؛ هالتر، دمبل، سیم‌کش و دستگاه‌ها'),
            ('gym_strength_foundations_30', 'strength', 'قدرت و بدنسازی پایه', 'متوسط', 4, 47, 17, 'محور ۴ حرکت مادر قدرتی', 'cyan', '#2563eb', 'باشگاه مجهز؛ هالتر، رک اسکوات، نیمکت، دمبل و سیم‌کش'),
            ('gym_shred_fatburn_intermediate_30', 'fat_loss', 'چربی‌سوزی و کات', 'متوسط تا پیشرفته', 4, 39, 17, 'فشار متابولیک و استراحت کوتاه', 'rose', '#e11d48', 'باشگاه مجهز؛ دمبل، سیم‌کش، نیمکت و دستگاه‌ها'),
            ('gym_vtaper_shoulders_back_30', 'hypertrophy', 'عضله‌سازی و تناسب', 'متوسط تا پیشرفته', 4, 44, 17, 'تخصصی عرض پشت و سرشانه', 'cyan', '#0891b2', 'باشگاه مجهز؛ سیم‌کش، دمبل، هالتر و نیمکت شیب‌دار'),
        ][idx - 11]
        return {'id': configs[0], 'title': text_field(s, 'عنوان نمایشی'), 'subtitle': text_field(s, 'زیرعنوان کوتاه'),
            'description': intro, 'category': configs[1], 'categoryLabel': configs[2], 'level': configs[3], 'durationDays': 30,
            'daysPerWeek': configs[4], 'sessionMinutes': configs[5], 'totalSessions': configs[6], 'locations': ['gym'],
            'equipment': configs[10], 'badge': text_field(s, 'برچسب کارت'), 'badgeTone': configs[8], 'accentColor': configs[9],
            'gradient': '', 'image': '', 'tags': [x.strip() for x in text_field(s, 'برچسب‌های کوتاه').split('،')],
            'highlights': bullet_list(section(s, 'ویژگی‌های اصلی')), 'targetAudience': bullet_list(section(s, 'این چالش برای چه کسانی مناسب است؟')),
            'expectedOutcome': text_field(outcome, 'توضیح'), 'outcomeTitle': text_field(outcome, 'عنوان'), 'phases': phases,
            'safetyNote': section(s, 'نکته ایمنی'), 'faqs': faqs, 'author': 'تیم بیوپاد', 'program': {'days': days}, 'active': True}
    return {'id': ['home_beginner_zero_30', 'home_core_beginner_30', 'home_glutes_legs_beginner_30', 'home_cardio_lowimpact_30', 'home_flexibility_mobility_30', 'home_fatburn_intermediate_30', 'home_fullbody_intermediate_30', 'gym_fullbody_beginner_30', 'gym_dumbbell_only_30', 'gym_glutes_legs_beginner_30', 'gym_upper_lower_intermediate_30'][idx],
        'title': text_field(s, 'عنوان نمایشی'), 'subtitle': text_field(s, 'زیرعنوان کوتاه'),
        'description': intro, 'category': ['beginner', 'core', 'lower_body', 'cardio', 'flexibility', 'fat_loss', 'full_body', 'full_body', 'strength', 'lower_body', 'full_body'][idx],
        'categoryLabel': ['شروع ورزش', 'شکم و مرکز', 'باسن و پا', 'هوازی', 'کشش و انعطاف', 'چربی‌سوزی', 'کل بدن', 'کل بدن', 'تمرین با دمبل', 'باسن و پا', 'بالاتنه و پایین‌تنه'][idx], 'level': 'متوسط' if idx in (5,6,10) else 'مبتدی', 'durationDays': 30,
        'daysPerWeek': [5,5,4,5,6,5,4,3,4,4,4][idx], 'sessionMinutes': [12,14,17,17,16,23,25,40,37,40,45][idx], 'totalSessions': [22,22,17,22,26,22,17,13,17,17,17][idx],
        'locations': ['gym'] if idx >= 7 else ['home'], 'equipment': ['وزن بدن؛ صندلی محکم و دیوار', 'زیرانداز یا سطح نرم', 'زیرانداز و صندلی محکم', 'سطح غیرلغزنده', 'زیرانداز یا سطح نرم', 'زیرانداز و سطح غیرلغزنده', 'زیرانداز یا سطح نرم', 'دستگاه‌های باشگاه، دمبل، سیم‌کش و نیمکت', 'یک جفت دمبل و نیمکت قابل تنظیم', 'دمبل، هالتر و دستگاه‌های باشگاه', 'هالتر، دمبل و دستگاه‌های باشگاه'][idx],
        'badge': text_field(s, 'برچسب کارت'), 'badgeTone': ['emerald', 'amber', 'purple', 'rose', 'purple', 'rose', 'cyan', 'cyan', 'amber', 'purple', 'cyan'][idx],
        'accentColor': ['#10b981', '#f59e0b', '#a855f7', '#f43f5e', '#8b5cf6', '#ef4444', '#06b6d4', '#0284c7', '#d97706', '#a855f7', '#0284c7'][idx], 'gradient': '', 'image': '',
        'tags': [x.strip() for x in text_field(s, 'برچسب‌های کوتاه').split('،')],
        'highlights': bullet_list(section(s, 'ویژگی‌های اصلی')),
        'targetAudience': bullet_list(section(s, 'این چالش برای چه کسانی مناسب است؟')),
        'expectedOutcome': text_field(outcome, 'توضیح'), 'outcomeTitle': text_field(outcome, 'عنوان'),
        'phases': phases,
        'safetyNote': section(s, 'نکته ایمنی'), 'faqs': faqs, 'author': 'تیم بیوپاد',
        'program': {'days': days}, 'active': True}

challenges = [make_challenge(p, i) for i, p in enumerate(sources)]
output = root / 'frontend/src/domains/challenges/lib/biopad-official-challenges.json'
assert len(catalog) == len(bank_ids)
output.write_text(json.dumps({'challenges': challenges, 'legacyExerciseMap': {v['legacy']: {'exId': v['id'], 'name': v['name'], 'cue': v['cue']} for v in catalog.values()}}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Generated {len(challenges)} challenges and mapped {len(catalog)} movements to the catalogue')
