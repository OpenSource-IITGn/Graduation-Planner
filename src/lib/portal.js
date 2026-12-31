// Reads courses copied from the institute portal's "Student Grade Details" page.
// Rows look like: 2026-2027 Semester I | CS 329 | Foundations of AI: Multiagent Systems | 4 | A
import { CAT, creditOf } from '../data/catalogue.js';
import { cleanCode, isTBD, norm, nowSem, real } from './format.js';

const CODE = /^[A-Z]{2,4}\s*:?\s*\d{3}[A-Z]?(?:\s*-\s*[A-Z0-9]+)?$/i;
const LINE = /^([A-Z]{2,4}\s*:?\s*\d{3}[A-Z]?(?:\s*-\s*[A-Z0-9]+)?)\s+(.+?)\s+(\d+(?:\.\d+)?)(?:\s+([A-Z]{1,3}[+-]?))?$/i;
const PERIOD = /^(20\d\d)\s*-\s*20\d\d\s*(?:Semester\s*-?\s*(II|I|2|1)\b|(Summer)(?:\s+(?:Term|Semester|Session)\b)?)/i;
const MARK = /\b([A-Z]{2,4} *:? *\d{3}[A-Z]?(?: *- *[A-Z0-9]+)?) *\([A-Z]\)/gi; // CS232(N) is CS232
const NUMBER = /^\d+(?:\.\d+)?$/;
const GRADE = /^[A-Z]{1,3}[+-]?$/;
const FAILED = 'F'; // every other grade is a pass

// Returns {rows, unread}. Browsers separate cells by tabs, line breaks or only spaces, so each
// row is taken to run from one academic year to the next. Text before the first is ignored.
export function parsePortal(text) {
  const rows = [], unread = [];
  const parts = String(text || '').replace(/\u00a0/g, ' ').replace(/[\u2010-\u2015\u2212]/g, '-').replace(MARK, '$1').split(/(?=\b20\d\d\s*-\s*20\d\d\b)/);
  for (const part of parts) {
    if (!/^20\d\d\s*-\s*20\d\d/.test(part)) continue;
    const plain = part.replace(/\s+/g, ' ').trim(), period = part.match(PERIOD);
    const cells = part.slice(period ? period[0].length : 0).split(/[\t\r\n]+/).map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (!period) { unread.push(plain.slice(0, 120)); continue; }
    if (!cells.length) continue; // a period on its own, such as a menu choice
    let row, used;
    const line = cells[0].match(LINE) || (!CODE.test(cells[0]) && cells.join(' ').match(LINE));
    if (line) {
      row = { code: line[1], title: line[2], cr: +line[3], grade: line[4] || '' };
      used = cells[0].match(LINE) ? 1 : cells.length;
    } else if (CODE.test(cells[0]) && cells[1]) {
      // the credit follows the title, which may itself be broken over two lines
      const at = [2, 3].find(i => NUMBER.test(cells[i] || ''));
      row = { code: cells[0], title: at ? cells.slice(1, at).join(' ') : cells[1], cr: at ? +cells[at] : null, grade: '' };
      used = at ? at + 1 : 2;
      if (GRADE.test(cells[used] || '')) row.grade = cells[used++];
    }
    if (!row) { unread.push(plain.slice(0, 120)); continue; }
    const half = period[3] ? 2.5 : /^(I|1)$/i.test(period[2]) ? 1 : 2;
    rows.push({ ...row, code: cleanCode(row.code), grade: row.grade.toUpperCase(), start: +period[1], half });
    // a course after the end of the row has no academic year, so it can't be placed
    cells.slice(used).forEach((c, i, rest) => { if (CODE.test(c)) unread.push([c, rest[i + 1]].filter(Boolean).join(' ')); });
  }
  return { rows, unread };
}

// The admission year the rows point to: the year of the Foundation Programme, or an earlier
// year than the plan's if there are courses from it. Otherwise the plan's own year.
export function admissionYear(rows, planYear) {
  const fp = rows.filter(r => r.code === 'FP100').map(r => r.start);
  return fp.length ? Math.min(...fp) : Math.min(planYear, ...rows.map(r => r.start));
}

const repeatable = code => code.startsWith('IN498');
const kindOf = code => (repeatable(code) ? 'ext' : /[1-4]99(-|$)/.test(code) ? 'project' : 'course');

// Decide what to do with each row for a student admitted in `year`. Each result has the course
// fields, `match` (id of the same course already in the plan), `on` (import it unless the
// student says otherwise), `can` (it has a place in the plan) and `note` (why not, or what changes).
export function reviewPortal(plan, rows, year) {
  const seen = new Set(), taken = new Set();
  const out = rows.map((r, order) => ({
    order, code: r.code, title: CAT[r.code]?.title || r.title, cr: r.cr ?? creditOf(r.code, year),
    grade: r.grade, term: (r.start - year) * 2 + r.half, kind: kindOf(r.code), can: true, on: true, note: '',
  })).sort((a, b) => b.term - a.term || a.order - b.order);
  // newest first, so when a course was repeated the latest pass is the one kept
  for (const r of out) {
    const skip = note => { r.on = false; r.note = note; };
    if (r.term < 1 || r.term > 20) { r.can = false; skip('Outside your programme. Check the admission year.'); continue; }
    if (!r.cr && !CAT[r.code] && !r.code.startsWith('PE')) { skip('Carries no credits'); continue; }
    if (seen.has(r.code) && !repeatable(r.code)) { r.can = false; skip('Repeated later'); continue; }
    const same = real(plan.courses).filter(c => !taken.has(c.id) && (c.code === r.code
      || (isTBD(c.code) && norm(c.title) === norm(r.title))));
    const old = repeatable(r.code) ? same.find(c => c.term === r.term) : same[0];
    if (r.grade === FAILED) {
      skip(`Grade ${r.grade}, not counted as passed` + (old && old.term <= r.term ? '. It is in your plan, so move it to when you will repeat it' : ''));
      continue;
    }
    if (r.cr === 1) { skip('One-credit short courses do not count toward graduation'); continue; }
    seen.add(r.code);
    if (!old) continue;
    taken.add(old.id);
    r.match = old.id;
    if (old.code === r.code && old.term === r.term && +old.cr === r.cr) { r.can = false; skip('Already in your plan'); }
    else r.note = 'In your plan already, will be updated';
  }
  return out.sort((a, b) => a.term - b.term || a.order - b.order);
}

// The current semester the rows point to: the one after the last graded semester, or the last
// semester itself while any of it is ungraded. Never earlier than the plan already says.
export function currentAfter(plan, reviewed, year) {
  const now = year === plan.year ? plan.cur : nowSem(year);
  const rows = reviewed.filter(r => r.cr && r.term >= 1 && r.term <= 20);
  if (!rows.length) return now;
  const last = Math.max(...rows.map(r => r.term));
  const next = Math.floor(last) + (rows.some(r => r.term === last && !r.grade) ? 0 : 1);
  if (next <= now) return now;
  return next <= 8 || plan.terms.includes(next) || next === last ? next : 99;
}
