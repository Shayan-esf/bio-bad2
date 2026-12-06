/* The words a Persian gym-goer uses, and what they mean in the catalogue's own vocabulary.
 *
 * This is the only hand-written knowledge in the parser, and it is deliberately the short list:
 * loan words the machine translation never produced ("لانگز" for a name the bank writes as
 * "لانج" only in English), Latin abbreviations, and the words that decide a line's shape (units,
 * day titles, ordinals). Everything the catalogue can speak for itself is read from the generated
 * asset instead — equipment and body-part names come from `library-fa.js`, not from a table here.
 *
 * The reason is the bug this whole change exists to fix: api/modules/assistant/rag/guardrails.js
 * keeps 29 hand-written exercise keywords with ids next to them, and the catalogue moved under
 * them, so "پرس پا" silently became "دراز و نشست" in people's plans. A table here that only holds
 * *words* cannot rot that way — an id is never written down, and the corpus test fails when an
 * alias stops matching anything in the bank.
 *
 * Every entry is passed through `normalizeFa` at load, so a table typed with ي or with a ZWNJ in
 * the wrong place still reads as the text the matcher sees.
 */
import { normalizeFa } from './normalize.js';

const set = list => new Set(list.map(normalizeFa));
// Keys are folded; values are only folded when they are words. A count or an order number is a
// number, and normalising it would hand the prescription reader a string where it adds one.
const foldValue = value => (Array.isArray(value)
  ? value.map(foldValue)
  : (typeof value === 'string' ? normalizeFa(value) : value));
const dict = table => Object.fromEntries(Object.entries(table).map(([k, v]) => [normalizeFa(k), foldValue(v)]));

// The glue of a Persian name: dropped from the words of a bank name *and* from the words of a line,
// so nobody has to type "با" to reach "پرس سینه با هالتر" and nobody is punished for typing it. It
// is safe to drop from both sides because no two exercises are told apart by a particle alone — the
// words that stay are the ones carrying the difference. Two names that are otherwise the same are
// what the corpus test checks, not this list.
// "عضلات" (muscles) belongs here too: the translated taxonomy writes "عضلات سینه" where the name
// says "سینه", and a word that means nothing but "the muscle called" cannot tell one lift from another.
export const PARTICLES = set([
  'با', 'به', 'و', 'روی', 'در', 'از', 'که', 'هم', 'ای', 'را', 'برای', 'تا', 'مورد', 'عضلات',
  'with', 'of', 'the', 'on', 'in', 'for', 'and', 'per', 'to',
]);

// Loan words and shorthand, expanded to the words the catalogue's English names use. A value is one
// phrase or several, and every one of its words has to be found; test/exercise-text-corpus.test.js
// fails if an expansion reaches nothing in the bank — an alias nobody can reach is worse than no
// alias, because it reads as a case that has been handled.
export const ALIASES = dict({
  // A spelling of the same loan word the bank chose differently: it types "لانژ" where a person
  // types "لانگز" or "لانج", and neither is a typo of the other. These are read alongside the
  // English words, because the row that says "Dumbbell Lunge" is the same row that says "لانژ دمبل".
  'لانگز': ['lunge', 'لانژ'], 'لانج': ['lunge', 'لانژ'], 'لانجز': ['lunge', 'لانژ'],
  'اسکات': ['squat', 'اسکوات'],
  'فیس پول': 'face pull',
  'پول اور': 'pullover',
  'هک': 'hack squat', 'هاک': 'hack squat', 'هاگ': 'hack squat',
  'شراگ': 'shrug',
  'دیپ': 'dip', 'پارالل': 'dip',
  'برپی': 'burpee',
  'لت': 'pulldown',
  'قایقی': 'row', 'قایم': 'row',
  'فلای': 'fly', 'فلاای': ['fly', 'فلای'], 'فلی': ['fly', 'فلای'],
  'پک دک': ['pec deck', 'butterfly', 'fly'], 'پروانه': ['butterfly', 'fly'],
  'کراس اوور': ['crossover', 'cable fly'], 'کراساور': ['crossover', 'cable fly'],
  'لاری': 'preacher',
  'هیپ تراست': 'hip thrust', 'پل باسن': ['glute bridge', 'hip thrust'],
  'فیله کمر': ['hyperextension', 'back extension'], 'فیله': ['hyperextension', 'back extension'],
  'کیک بک': 'kickback',
  'ارنولد': 'arnold',
  'نشر جانب': 'lateral raise', 'نشر از جانب': 'lateral raise', 'نشر بغل': 'lateral raise',
  'نشر جلو': 'front raise', 'نشر از جلو': 'front raise',
  'نشر خم': ['rear lateral raise', 'bent over lateral raise'],
  'اسکی فضایی': 'elliptical',
  'سوپرمن': 'superman',
  'گود مورنینگ': 'good morning',
  'فارمر': ['farmer', 'farmers'], 'فامرز': ['farmer', 'farmers'],
  'وودچاپ': ['woodchop', 'wood chop'],
  'بی سی پی': 'curl',
  'تی بار': 't bar',
});

// Latin abbreviations people type into a Persian line, and the words they stand for. The expansion
// is a phrase, so all of its words have to be present, which is what keeps "dl" off the front of a
// list of deadlift lookalikes.
export const SHORTFORMS = dict({
  db: 'dumbbell', dbs: 'dumbbell', bb: 'barbell', kb: 'kettlebell', kbs: 'kettlebell',
  kettle: 'kettlebell', ez: 'ez barbell', sm: 'smith machine', bw: 'body weight', bodyweight: 'body weight',
  ohp: ['overhead press', 'shoulder press', 'military press'], rdl: 'romanian deadlift',
  sldl: 'stiff leg deadlift', dl: 'deadlift', bp: 'bench press', trx: 'suspension',
  pullup: 'pull up', chinup: 'chin up', pushup: 'push up', pressup: 'push up', situp: 'sit up',
  skullcrusher: 'lying triceps extension', pulldown: 'pull down', flye: 'fly', flyes: 'fly', flies: 'fly',
  machine: ['lever', 'machine'], lever: ['lever', 'machine'], abs: ['crunch', 'abs'],
  hammy: 'hamstring', hammies: 'hamstring', quad: ['quads', 'quadriceps'], tricep: 'triceps',
  bicep: 'biceps', delt: ['delts', 'shoulder'], lat: ['lats', 'pulldown'], trap: ['traps', 'shrug'],
  glute: 'glutes', calf: ['calf', 'calves'],
});

// Equipment families: "ez barbell" and "barbell" are two catalogue values for the same bar, so a
// line that says هالتر must not reject the EZ variation — and must still reject the dumbbell one.
const FAMILY_OF = dict({
  barbell: 'barbell', 'ez barbell': 'barbell', 'olympic barbell': 'barbell', 'trap bar': 'barbell', landmine: 'barbell',
  cable: 'cable', rope: 'cable',
  'leverage machine': 'machine', 'smith machine': 'machine', 'sled machine': 'machine', assisted: 'machine',
  'elliptical machine': 'machine', 'stepmill machine': 'machine', 'skierg machine': 'machine',
  'stationary bike': 'machine', 'upper body ergometer': 'machine',
  band: 'band', 'resistance band': 'band', 'suspension trainer': 'band',
  'body weight': 'body', weighted: 'body', 'weight plate': 'body',
  dumbbell: 'dumbbell', kettlebell: 'kettlebell', hammer: 'hammer', roller: 'roller', 'wheel roller': 'roller',
  'medicine ball': 'ball', 'stability ball': 'ball', 'bosu ball': 'ball', macebell: 'macebell', sandbag: 'sandbag', tire: 'tire',
});
export const eqFamily = english => FAMILY_OF[normalizeFa(english)] || normalizeFa(english);

// Positions that cannot belong to the same lift. A line that says نشسته and a name that says
// خوابیده is a different exercise, not a sloppier spelling of the same one — measured on the
// bank, where ایستاده, نشسته and خوابیده each head 380-440 names.
// A group is matched longest-phrase-first and what it consumes is masked out, so "دست باز" is
// never read as "باز" and "شیب دار معکوس" never as "شیب دار".
export const EXCLUSIVE_GROUPS = [
  ['ایستاده', 'نشسته', 'خوابیده', 'خوابیده به شکم', 'چهار دست و پا', 'زانو زده'],
  ['دست باز', 'دست جمع', 'دست متقارن'],
  ['شیب دار معکوس', 'شیب دار', 'تخت'],
  ['تک پا', 'دو پا'],
].map(list => list.map(normalizeFa));

// A line that begins with one of these is a day heading, not an exercise — and the number or the
// ordinal after it says which day, which is how one text becomes several routines.
// "اسپلیت" is on the list although the bank writes "اسپلیت اسکوات": it names a way of training, and
// only `SEARCH_STOP` below decides what a line is searched with.
export const TITLE_WORDS = set(['روز', 'جلسه', 'تمرین', 'برنامه', 'اسپلیت', 'day', 'session', 'workout', 'routine', 'split']);

// Words a line is not searched with, even though they are words the line said. The heading words say
// which session it is, not which lift; and "حرکت" is Persian for "movement", which 61 machine-
// translated rows are literally named — so a line reading "حرکت ناشناخته" would otherwise be answered
// by one of them with complete confidence. "تمرین" stays searchable: a person's own exercise is
// often named with it, and no bank row is.
export const SEARCH_STOP = set(['روز', 'جلسه', 'برنامه', 'day', 'session', 'workout', 'حرکت']);

export const ORDINALS = dict({
  اول: 1, دوم: 2, سوم: 3, چهارم: 4, پنجم: 5, ششم: 6, هفتم: 7, هشتم: 8, نهم: 9, دهم: 10,
  یازدهم: 11, دوازدهم: 12, first: 1, second: 2, third: 3,
});
// The weekday names, in the order the app's own week is drawn (Saturday first, the same `WEEK_DAYS`
// the frontend sorts a plan by).
export const WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];

// What a number means where it sits. `ست` counts sets, `تایی` counts reps, and a unit of time with
// no rep count next to it is a hold, not a rest — the mistake the old parser made of "پلانک ۳ ست ۶۰
// ثانیه", which came out as 10 reps and 60 seconds of rest.
export const SET_WORDS = set(['ست', 'ستها', 'set', 'sets', 'راند', 'round', 'rounds']);
export const REP_WORDS = set(['تایی', 'تکرار', 'تکرارها', 'rep', 'reps']);
export const WEIGHT_WORDS = set(['کیلو', 'کیلوگرم', 'kg', 'kgs', 'kilos', 'kilo', 'پوند', 'lb', 'lbs', 'وزن', 'وزنه']);
export const SECOND_WORDS = set(['ثانیه', 'ثانیهها', 'sec', 'secs', 'second', 'seconds', 's']);
export const MINUTE_WORDS = set(['دقیقه', 'دقایق', 'مین', 'مینیوت', 'min', 'mins', 'minute', 'minutes']);
export const REST_WORDS = set(['استراحت', 'ریست', 'rest', 'break']);
export const HOLD_WORDS = set(['نگه', 'نگه داشتن', 'هولد', 'hold', 'iso']);
export const NOTE_WORDS = set([
  'سوپرست', 'دو رو', 'دور رو', 'پیرامید', 'پیرامیدی', 'amrap', 'ناتوانی', 'بی وقفه',
  'چرخشی', 'مدور', 'circuit', 'superset', 'pyramid', 'drop', 'dropset', 'tempo',
]);
// Spelled-out counts, so "سه ست دوازده تایی" reads the way "۳ ست ۱۲ تایی" does. A count written as
// two words ("بیست و چهار") is not supported: nobody writes a rep count that way, and a lookup by
// single token is what keeps this table honest.
export const NUMBER_WORDS = dict({
  یک: 1, دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6, شیش: 6, هفت: 7, هشت: 8, نه: 9, ده: 10,
  یازده: 11, دوازده: 12, سیزده: 13, چهارده: 14, پانزده: 15, شانزده: 16, هفده: 17, هجده: 18, نوزده: 19, بیست: 20,
  سی: 30, چهل: 40, پنجاه: 50, شصت: 60, هفتاد: 70, هشتاد: 80, نود: 90, صد: 100, دویست: 200,
});
