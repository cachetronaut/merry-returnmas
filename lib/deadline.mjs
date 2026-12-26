// Plain code, no model. Turns a policy into a date, or says exactly why it can't.
import { findStore } from './policies.mjs';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const NUMBER_WORDS = { seven: 7, ten: 10, fourteen: 14, fifteen: 15, twenty: 20, thirty: 30, 'forty-five': 45, sixty: 60, ninety: 90, one: 1, two: 2, three: 3, four: 4, six: 6 };
const DATE = String.raw`(?:(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?|(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?)`;
const CATEGORY_WORDS = [
  ['electronics', /\belectronics?\b/i], ['phone', /\b(cell |mobile )?phones?\b/i],
  ['decor', /\b(holiday|christmas|seasonal) (decor|decorations?|items)\b/i], ['clothing', /\b(clothing|apparel)\b/i],
];

const iso = (y, m, d) => {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null;
};
export const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && iso(+s.slice(0, 4), +s.slice(5, 7), +s.slice(8, 10)) === s;
export const addDays = (date, n) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const addMonths = (date, n) => {
  const [y, m, d] = date.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
};
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const today = (tz = 'America/New_York') => {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date()); }
  catch { return today(); }
};
export const pretty = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

function readDate(groups, fallbackYear) {
  const [mon, day, year, m2, d2, y2] = groups;
  const m = mon ? MONTHS.indexOf(mon.toLowerCase().slice(0, 3)) + 1 : +m2;
  const y = year || y2;
  return iso(y ? (+y < 100 ? 2000 + +y : +y) : fallbackYear, m, +(day || d2));
}

// One sentence of a printed policy -> { until } | { days } | { final } | null
function readClause(clause, bought) {
  const cats = CATEGORY_WORDS.filter(([, re]) => re.test(clause)).map(([c]) => c);
  if (/\b(all sales?( are)? final|final sale|no (returns|refunds))\b/i.test(clause)) return { cats, final: true };

  const range = new RegExp(`${DATE}\\s*(?:-|–|to|through|thru|and)\\s*${DATE}.*?(?:through|thru|until|by|before)\\s+${DATE}`, 'i').exec(clause);
  if (range) {
    if (!bought) return { cats, needsDate: true };
    const y = +bought.slice(0, 4);
    const from = readDate(range.slice(1, 7), y);
    const to = readDate(range.slice(7, 13), y);
    if (!from || !to) return null;
    let until = readDate(range.slice(13, 19), +to.slice(0, 4));
    if (until && until < to) until = `${+until.slice(0, 4) + 1}${until.slice(4)}`;
    return { cats, range: true, applies: bought >= from && bought <= to, until };
  }

  const until = new RegExp(`(?:through|thru|until|by|before|no later than)\\s+${DATE}`, 'i').exec(clause);
  if (until) {
    const yearPrinted = until[3] || until[6];
    if (!yearPrinted && !bought) return { cats, needsDate: true };
    let d = readDate(until.slice(1, 7), +(bought || '0').slice(0, 4));
    if (d && !yearPrinted && d < bought) d = `${+d.slice(0, 4) + 1}${d.slice(4)}`;
    if (d && /\bbefore\s/i.test(until[0])) d = addDays(d, -1);
    return d ? { cats, until: d } : null;
  }

  const span = /\b(\d{1,3}|[a-z]+(?:-five)?)[\s-]*(day|week|month)s?\b/i.exec(clause);
  if (span) {
    const n = +span[1] || NUMBER_WORDS[span[1].toLowerCase()];
    if (!n) return null;
    if (!bought) return { cats, needsDate: true };
    const unit = span[2].toLowerCase();
    return { cats, until: unit === 'month' ? addMonths(bought, n) : addDays(bought, unit === 'week' ? n * 7 : n) };
  }
  return null;
}

function fromReceipt({ policyQuote, purchaseDate, category }) {
  // Split into sentences without breaking "Jan. 5" or "Dec. 24".
  const clauses = policyQuote.replace(/\b(jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\./gi, '$1').split(/[.;\n]+/).map((c) => c.trim()).filter(Boolean);
  const read = clauses.map((c) => readClause(c, purchaseDate)).filter(Boolean)
    .filter((r) => !r.cats.length || r.cats.includes(category));
  const special = read.filter((r) => r.cats.length);
  const rules = special.length ? special : read;
  if (!rules.length) return null;
  if (rules.some((r) => r.final)) return { status: 'final' };
  const holiday = rules.find((r) => r.range && r.applies);
  if (holiday?.until) return { status: 'known', date: holiday.until };
  const dates = rules.filter((r) => !r.range && r.until).map((r) => r.until).sort();
  // Two printed windows ("refund in 30 days, store credit in 60"): take the earlier, it is safe for both.
  if (dates.length) return { status: 'known', date: dates[0], note: dates.length > 1 && dates[0] !== dates.at(-1) ? 'The receipt prints more than one window, so this is the earliest.' : undefined };
  if (rules.some((r) => r.needsDate)) return { status: 'unknown', why: 'no-date' };
  return null;
}

function fromStorePage(store, { purchaseDate, category }) {
  if (!purchaseDate) return { status: 'unknown', why: 'no-date' };
  for (const r of store.rules) {
    if (r.categories && !r.categories.includes(category)) continue;
    if (r.notCategories?.includes(category)) continue;
    if (r.from && (purchaseDate < r.from || purchaseDate > r.to)) continue;
    let date = r.until || addDays(purchaseDate, r.dayOne ? r.days - 1 : r.days);
    if (r.orDays) date = [date, addDays(purchaseDate, r.orDays)].sort().at(-1);
    return { status: 'known', date, quote: r.quote, url: r.url, note: r.note };
  }
  return { status: 'unknown', why: 'page-silent' };
}

export function findDeadline(read, now) {
  const purchaseDate = isDate(read.purchaseDate) && read.purchaseDate <= addDays(now, 1) ? read.purchaseDate : null;
  const facts = { ...read, purchaseDate };
  const store = findStore(read.store);
  let result = null;
  let source = null;

  if (read.policyQuote) {
    result = fromReceipt(facts);
    source = { kind: 'receipt', quote: read.policyQuote };
  }
  // Nobody gives you more than two years. A date that far out was misread, or somebody is pulling Flo's leg.
  if (result?.date && result.date > addDays(purchaseDate || now, 740)) result = { status: 'unknown', why: 'unreadable-policy' };
  if (!result && store) {
    result = fromStorePage(store, facts);
    source = { kind: 'store-page', store: store.name, url: result.url || store.url, checked: store.checked, quote: result.quote || null };
  }
  if (!result) {
    result = { status: 'unknown', why: read.policyQuote ? 'unreadable-policy' : read.store ? 'no-policy' : 'no-store' };
    if (!read.policyQuote) source = null;
  }

  const out = { status: result.status, date: result.date || null, why: result.why || null, note: result.note || null, source };
  if (out.date) {
    out.daysLeft = daysBetween(now, out.date);
    out.pretty = pretty(out.date);
    if (out.daysLeft < 0) out.status = 'passed';
  }
  return out;
}

export const WHY = {
  'no-date': "I don't know. Nobody told me when it was bought, and I don't guess. I've been wrong before. I bought this sweater.",
  'no-store': "I don't know. There's no store and no policy on this. I don't guess, hon.",
  'no-policy': "I don't know. The receipt doesn't print a policy, and I haven't got that store's official page. I don't guess, hon.",
  'unreadable-policy': "I don't know. There's a policy on here but I can't turn it into a date. Read it yourself below. I don't guess, hon.",
  'page-silent': "I don't know. The store's official page doesn't cover this one. The link's below. I don't guess, hon.",
};
