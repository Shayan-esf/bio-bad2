/* Which exercise a line means, chosen from the catalogue and nothing else.
 *
 * Three passes, cheapest and most certain first, and each one only ever reads the bank:
 *   A — the words of a name, in order, inside the line. "ددلیفت رومانیایی دمبل" is a name that
 *       appears whole, and nothing had to be inferred. This is where most of a real plan lands.
 *   B — the words of a name and the words of a line covering each other. "زیربغل دست باز" against a
 *       bank that writes "زیربغل سیم‌کش دست باز": the lift is named, the rest is implied.
 *   C — a body part or a piece of equipment and no lift named at all. "سینه" is Tier C, and it is
 *       answered as a list to choose from, never as one exercise picked behind someone's back.
 *
 * What decides a winner is not only the score. Two rejections are worth more than any number, because
 * they are the difference between the right lift and a wrong one that still reads plausible: a line
 * that says دمبل does not become a barbell exercise, and a line that says نشسته does not become a
 * name that says خوابیده. Both were measured on the bank, where each of those words heads 300-450
 * names — guess wrong there and the plan is quietly wrong.
 *
 * And when nothing clears the bar the answer is "none", with the best few rows attached as the
 * choices a person can pick from. What this replaces was a table of 29 hand-written keywords with
 * catalogue ids beside them, out of date, which turned "پرس پا" into "دراز و نشست" and wrote it into
 * someone's routine without a word of doubt.
 */
import { EQ_FA } from '../library-fa.js';
import { catalog, candidates } from './catalog.js';
import { ALIASES, EXCLUSIVE_GROUPS, SHORTFORMS, eqFamily } from './lexicon.js';
import { editDistance, isPersian, nameTokens, normalizeFa, typosFor } from './normalize.js';

const spaced = phrase => ` ${phrase} `;

// Phrases to look for in a line's signal, longest first and masked once consumed: "سیم کش" reads as
// cable and its "کش" is then gone, so it cannot also arrive as a resistance band.
function phraseTable(pairs) {
  const out = [];
  for (const [value, phrase] of pairs) {
    for (const p of [phrase, value]) {
      const folded = normalizeFa(p);
      if (folded && folded.length > 1) out.push({ phrase: folded, value });
    }
  }
  return out.sort((a, b) => b.phrase.length - a.phrase.length);
}

const EQ_TABLE = phraseTable(Object.entries(EQ_FA));
// Each position group is searched on its own: a line holds at most one of them, and which one it
// holds is what a name has to agree with.
const POSE_TABLES = EXCLUSIVE_GROUPS.map(group => phraseTable(group.map(p => [p, p])));

export function equipmentIn(signal) {
  const found = new Set();
  let text = ` ${signal} `;
  for (const { phrase, value } of EQ_TABLE) {
    let at = text.indexOf(spaced(phrase));
    while (at !== -1) {
      found.add(value);
      text = text.slice(0, at) + ' ' + text.slice(at + spaced(phrase).length);
      at = text.indexOf(spaced(phrase));
    }
  }
  return found;
}

// Which position each group names in this line, longest member first.
export function posturesIn(signal) {
  const found = new Map();
  let text = ` ${signal} `;
  POSE_TABLES.forEach((table, group) => {
    for (const { phrase } of table) {
      const at = text.indexOf(spaced(phrase));
      if (at === -1) continue;
      found.set(group, phrase);
      text = text.slice(0, at) + ' ' + text.slice(at + spaced(phrase).length);
      break;
    }
  });
  return found;
}

/* What the line asks the bank for: its own words, plus the words the bank uses for the shorthand it
 * was written in. A needle is a group of words that must all sit in the same name, so an
 * abbreviation standing for a phrase ("فیس پول" for "face pull") pulls in the fifteen rows holding
 * both words, not the two thousand holding one of them.
 */
// Pre-folded alias entries so `needles()` never allocates a RegExp per alias on every line.
const ALIAS_ENTRIES = Object.entries(ALIASES).map(([alias, expansion]) => ({
  padded: spaced(alias),
  tokens: nameTokens(alias),
  expansion,
}));

export function needles(words, signal) {
  const groups = words.map(w => [w]);
  const query = new Set(words);
  const expand = new Map();
  const paddedSignal = spaced(signal);
  const add = keys => {
    // One group per phrase: "ohp" stands for three different names, and a row has to hold all the
    // words of one of them, not one word from each.
    for (const phrase of [].concat(keys.expansion)) {
      const parts = nameTokens(phrase);
      if (!parts.length) continue;
      groups.push(parts);
      for (const p of parts) query.add(p);
      for (const key of keys.tokens) {
        const set = expand.get(key) || new Set();
        for (const p of parts) set.add(p);
        expand.set(key, set);
      }
    }
  };
  for (const entry of ALIAS_ENTRIES) {
    if (paddedSignal.includes(entry.padded)) add(entry);
  }
  for (const word of words) {
    if (SHORTFORMS[word]) add({ tokens: [word], expansion: SHORTFORMS[word] });
  }
  return { groups, query, expand };
}

// The spellings the bank does hold that are one keystroke from a word it does not. Only asked for a
// word no index carries, so "ددلیفت" is never broadened, and only words long enough to be worth
// guessing at (see `typosFor`).
function neighbours(word) {
  const max = typosFor(word);
  if (!max || word.length < 4) return [];
  const c = catalog();
  const out = [];
  const vocabs = isPersian(word) ? [c.postFa] : [c.postEn];
  for (const vocab of vocabs) {
    for (const held of vocab.keys()) {
      if (Math.abs(held.length - word.length) > max) continue;
      if (editDistance(word, held, max) <= max) out.push(held);
    }
  }
  return out;
}

const NO_EXPANSION = new Set();
const NO_KIT = new Set();
const TIER_RANK = { A: 0, B: 1, C: 2 };

// Does this name explain a word of the line — as itself, as the bank's spelling of the shorthand the
// person typed ("لانگز" is explained by a name holding "lunge"), or as two of its words run
// together, which is what a phone without a space produces ("سیمکش" for "سیم کش").
function explained(word, nameWords, ctx) {
  if (nameWords.includes(word)) return true;
  const expanded = ctx.expand.get(word);
  if (expanded) {
    for (const e of expanded) {
      if (nameWords.includes(e)) return true;
    }
  }
  for (let i = 0; i + 1 < nameWords.length; i++) {
    if (nameWords[i] + nameWords[i + 1] === word || nameWords[i + 1] + nameWords[i] === word) return true;
  }
  return false;
}

/* A line word the bank does not spell may be two of its words typed without the space between them,
 * which is the most common thing a phone keyboard does to Persian. Every split is tried and the ones
 * whose halves are both real name words are kept ("سیمکش" → سیم + کش, "بالاسینه" → بالا + سینه); a
 * half the bank has never used is not a word anyone meant, which is what keeps the two-letter side
 * ("کش") from inventing splits.
 */
const GLUE_MIN = 2;
function glueSplits(word) {
  const c = catalog();
  const known = w => c.postFa.has(w) || c.postEn.has(w);
  const out = [];
  for (let i = GLUE_MIN; i <= word.length - GLUE_MIN; i++) {
    const a = word.slice(0, i);
    const b = word.slice(i);
    if (known(a) && known(b)) out.push([a, b]);
  }
  return out;
}

/* How a name's words sit in a line: how many of them the line said, how wide a window those words
 * sit in, and how much of the line the name explains.
 *
 * Order is not counted. Persian puts its adjectives where it likes and "پشت بازو خوابیده هالتر" is
 * the same lift written the other way round, which an in-order run would have called a worse match
 * than the name missing "خوابیده" altogether. What does count is the line's own words sitting inside
 * the window without belonging to the name — a name that has to reach over "نیمکت" to gather its own
 * words is a looser fit than one that sits next to itself.
 */
function runOf(nameWords, ctx) {
  const said = word => ctx.expand.get(word) || NO_EXPANSION;
  const where = nameWords.map(() => -1);
  // A word of the line answers for one word of the name — otherwise a name that says "سیم کش" and a
  // name that says "سیم کش با کش" both read as fully said by "سیمکش", and the longer one wins on a
  // word the person never typed.
  const taken = new Set();
  nameWords.forEach((word, i) => {
    const at = ctx.words.findIndex((line, k) => !taken.has(k) && (line === word || said(line).has(word)));
    if (at >= 0) { where[i] = at; taken.add(at); }
  });
  // A word the line never said alone may have been said glued to its neighbour in the name, in which
  // case it shares that neighbour's place: "سیمکش" is the two words سیم and کش, and nothing else.
  nameWords.forEach((word, i) => {
    if (where[i] >= 0) return;
    for (const j of [i - 1, i + 1]) {
      const other = nameWords[j];
      if (!other || where[j] < 0 || ctx.words[where[j]] === other) continue;
      if (ctx.words[where[j]] === other + word || ctx.words[where[j]] === word + other) where[i] = where[j];
    }
  });
  const hits = where.filter(p => p >= 0);
  const present = hits.length;
  const spread = present ? Math.max(...hits) - Math.min(...hits) + 1 - new Set(hits).size : 0;
  const covered = ctx.words.reduce((n, w) => n + (explained(w, nameWords, ctx) ? 1 : 0), 0);
  const throughDictionary = ctx.words.reduce((n, w) => n + (!nameWords.includes(w) && explained(w, nameWords, ctx) ? 1 : 0), 0);
  // The words of the line this name leaves over. They are what the person said that is neither the
  // lift's name nor its prescription — "هر پا", "نیمکت" — and the caller keeps them as the note, so
  // they have to be measured here, where the bank's spellings and the dictionary's expansions are
  // known and nowhere else.
  const unexplained = ctx.words.filter(w => !explained(w, nameWords, ctx));
  return { present, spread, covered, throughDictionary, unexplained, missing: nameWords.length - present };
}

const W = {
  contiguous: 45,     // the name appears whole in the line
  perNameWord: 12,    // and every word of it that carried the match
  perSpread: 3,       // the line's own words sitting inside the name's window
  perMissing: 4,      // words of the name the line never said
  agreeEquipment: 9,
  agreePosture: 10,   // a line that says نشسته means the name that says نشسته
  agreeBody: 6,
  kit: 4,             // a lift the person said they have the equipment for
  core: 6,            // one of the 1,324 lifts the app shipped with
  wholeLine: 12,      // the line said nothing the name does not have
  nearMiss: 14,       // neither whole nor a good cover, but two words agree
  floor: 22,          // below this nothing was really matched
  rival: 10,          // closer than this, and the choice is the person's to make
  minRecall: 0.6,     // how much of the line the name has to explain
};

/* One candidate, scored; null when it is refused.
 *
 * The refusals are the two that matter. Equipment: a line that named a dumbbell is not a barbell
 * exercise, and "body weight" is not exempt either — "شنا با دمبل" is a different movement.
 * Position: one line, one posture; a name that says خوابیده is refused when the line said نشسته, and
 * a name that says what the line said is worth more than one that says nothing either way.
 *
 * A Tier C hit — a body part or a piece of equipment in common and no lift named — is scored but
 * never *chosen*: it fills the list a person picks from, so a line the bank cannot answer still
 * arrives with something to answer it.
 */
export function scoreRow(row, ctx) {
  if (ctx.equipmentFamilies.size && row.eq && !ctx.equipmentFamilies.has(row.family)) return null;
  let agreesPosture = false;
  if (ctx.postures.size) {
    const nameText = spaced(`${row.faText} ${row.enText}`);
    for (const [group, phrase] of ctx.postures) {
      if (nameText.includes(spaced(phrase))) { agreesPosture = true; continue; }
      for (const other of POSE_TABLES[group]) {
        if (other.phrase !== phrase && nameText.includes(spaced(other.phrase))) return null;
      }
    }
  }

  const fa = runOf(row.faWords, ctx);
  const en = runOf(row.enWords, ctx);
  const pick = fa.present >= en.present ? fa : en;
  const nameWords = pick === fa ? row.faWords : row.enWords;
  if (!pick.present || !nameWords.length) return null;

  const agreesEquipment = row.eqWords.some(w => ctx.equipment.has(w));
  const agreesBody = row.bodyWords.some(w => ctx.query.has(w));
  const precision = pick.present / nameWords.length;
  const recall = ctx.words.length ? pick.covered / ctx.words.length : 0;
  const whole = pick.present === nameWords.length;
  let score = 0;
  if (whole) score = W.contiguous - W.perSpread * pick.spread + W.perNameWord * pick.present;
  else if (recall >= W.minRecall && (pick.present >= 2 || pick.throughDictionary)) {
    score = W.perNameWord * pick.present - W.perMissing * pick.missing;
  } else if (pick.present >= 2) score = W.perNameWord * pick.present - W.perMissing * pick.missing - W.nearMiss;
  else if (agreesEquipment || agreesBody || agreesPosture) {
    return {
      score: W.perNameWord * pick.present + (agreesEquipment ? W.agreeEquipment : 0) + (agreesBody ? W.agreeBody : 0),
      tier: 'C', hits: pick.present, spread: pick.spread, precision, recall,
    };
  } else return null;

  if (agreesEquipment) score += W.agreeEquipment;
  if (agreesPosture) score += W.agreePosture;
  if (agreesBody) score += W.agreeBody;
  if (ctx.kit.size && ctx.kit.has(row.family)) score += W.kit;
  if (row.core) score += W.core;
  if (whole && ctx.words.every(w => explained(w, nameWords, ctx))) score += W.wholeLine;

  const tier = whole && pick.spread <= 1 ? 'A' : whole || (precision >= 0.5 && recall >= 0.5) ? 'B' : 'C';
  return { score, tier, hits: pick.present, spread: pick.spread, precision, recall, unexplained: pick.unexplained };
}

/* The exercise a line means, or the best few it could mean.
 *
 * `customs` are the person's own exercises and they are scored first, so a plan that already holds
 * "تمرین خاص من" answers to that rather than to the nearest bank lift. Ranking after that is score,
 * then the shorter name, then catalogue order — which is the deliberate core-first order the
 * generated asset is stored in, and the rule that settles 1,092 duplicated Persian names without
 * inventing a preference of its own.
 *
 * Confidence is only ever `high` when the name was found whole, in order, with nothing of the line
 * left unexplained and no *different* lift close behind it. Two rows sharing one Persian name are not
 * a close rival: the person typed that name, and the alternatives list still shows the twin.
 */
export function matchLine(line, customs = [], kit = NO_KIT) {
  const words = line.words;
  if (!words.length) return { row: null, confidence: 'none', tier: null, score: 0, alternatives: [] };
  const c = catalog();
  const { groups, query, expand } = needles(words, line.signal);
  for (const w of words) {
    if (c.postFa.has(w) || c.postEn.has(w)) continue;
    // A word the bank does not spell is read as the spellings it does (one keystroke away, or two
    // words typed as one). The score still does not pretend the typing was exact: `certain` below
    // turns on what matched whole, and a rescued word alone never earns a high confidence.
    const set = expand.get(w) || new Set();
    for (const near of neighbours(w)) { query.add(near); set.add(near); groups.push([near]); }
    for (const pair of glueSplits(w)) {
      for (const half of pair) { query.add(half); set.add(half); }
      groups.push(pair);
    }
    if (set.size) expand.set(w, set);
  }
  const equipment = equipmentIn(line.signal);
  const ctx = {
    words,
    query,
    expand,
    kit,
    equipment,
    equipmentFamilies: equipment.size ? new Set([...equipment].map(eqFamily)) : NO_KIT,
    postures: posturesIn(line.signal),
  };
  const pool = candidates(groups).map(i => c.rows[i]);
  // A certain pass outranks a lucky score: a Tier B name that says most of the line beats a row that
  // only shares a word and a machine with it, however the points fall out.
  const scored = [...customs, ...pool]
    .map(row => ({ row, hit: scoreRow(row, ctx) }))
    .filter(x => x.hit)
    .sort((a, b) => TIER_RANK[a.hit.tier] - TIER_RANK[b.hit.tier]
      || b.hit.score - a.hit.score
      || (a.row.faWords.length + a.row.enWords.length) - (b.row.faWords.length + b.row.enWords.length)
      || a.row.i - b.row.i);

  const alternatives = [...new Map(scored.slice(0, 20).map(x => [x.row.id, x])).values()]
    .slice(0, 3)
    .map(x => ({ id: x.row.id, nameFa: x.row.fa || x.row.n, score: x.hit.score }));
  const top = scored[0];
  if (!top || top.hit.score < W.floor || top.hit.tier === 'C') {
    return { row: null, confidence: 'none', tier: top?.hit.tier ?? null, score: top?.hit.score ?? 0, alternatives };
  }
  const sameName = r => (r.row.faText || r.row.enText) === (top.row.faText || top.row.enText);
  const rival = scored.slice(1).find(x => x.row.id !== top.row.id && !sameName(x));
  const certain = top.hit.tier === 'A' && top.hit.spread === 0 && top.hit.recall >= 0.99;
  return {
    row: top.row,
    tier: top.hit.tier,
    score: top.hit.score,
    unexplained: top.hit.unexplained,
    confidence: certain && (!rival || rival.hit.score < top.hit.score - W.rival) ? 'high' : 'low',
    alternatives,
  };
}
