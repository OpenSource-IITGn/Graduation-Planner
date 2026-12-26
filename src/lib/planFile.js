// The .gradplan.json format. docs/gradplan-format.md describes it.
import { PROGRAMMES, basketsFor } from '../data/programmes.js';
import { MINORS } from '../data/minors.js';
import { KINDS, PLATFORMS, cleanCode, nowSem, uid } from './format.js';

const NOT_A_PLAN = 'That is not a plan file. Choose one saved with "Save plan file".';
export const MAX_FILE_BYTES = 2e6;

export const writePlanFile = plan => JSON.stringify({ type: 'gradplan', version: 1, saved: new Date().toISOString(), plan }, null, 1);
export const planFileName = plan => ((plan.name || '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'My graduation plan') + '.gradplan.json';

export function readPlanFile(text) {
  let f;
  try { f = JSON.parse(text); } catch { throw new Error(NOT_A_PLAN); }
  const plan = f?.type === 'gradplan' ? cleanPlan(f.plan) : null;
  if (!plan) throw new Error(NOT_A_PLAN);
  return plan;
}

// Rebuild a plan field by field, so a damaged or edited one can't break the page.
// Returns null when it isn't a plan at all.
export function cleanPlan(p) {
  if (!p || p.v !== 1 || !Object.hasOwn(PROGRAMMES, p.prog) || !Array.isArray(p.courses)) return null;
  const list = v => (Array.isArray(v) ? v : []);
  const str = (v, n) => String(v ?? '').slice(0, n);
  const num = (v, hi, d = 0) => (Number.isFinite(+v) && v !== null ? Math.min(hi, Math.max(0, +v)) : d);
  const isTerm = t => typeof t === 'number' && t >= 1 && t <= 20 && (t * 2) % 1 === 0;
  const year = Math.min(2026, Math.max(PROGRAMMES[p.prog].from, Math.round(num(p.year, 2026, 2024))));

  const ids = {};
  const custom = list(p.custom).map(c => { const id = 'c' + uid(); ids[c?.id] = id; return { id, name: str(c?.name, 60) || 'Basket', target: num(c?.target, 200) }; });
  const known = new Set([...basketsFor(p.prog, year).map(b => b.id), 'x']);
  const basket = b => (known.has(b) ? b : Object.hasOwn(ids, b) ? ids[b] : 'x');
  const goals = [...new Set(list(p.goals).filter(g => g === 'hon' || (typeof g === 'string' && Object.hasOwn(MINORS, g) && MINORS[g].not !== p.prog)))];

  const courses = p.courses.filter(c => c && typeof c === 'object').slice(0, 300).map(c => ({
    id: uid(),
    ph: c.ph ? 1 : 0,
    code: cleanCode(str(c.code, 30)),
    title: str(c.title, 200),
    cr: num(c.cr, 40),
    term: isTerm(c.term) ? c.term : 1,
    b: basket(c.b),
    goal: goals.includes(c.goal) ? c.goal : '',
    kind: Object.hasOwn(KINDS, c.kind) ? c.kind : 'course',
    plat: Object.hasOwn(PLATFORMS, c.plat) ? c.plat : '',
    okd: c.okd ? 1 : 0,
  }));
  const terms = [...new Set([1, 2, 3, 4, 5, 6, 7, 8, ...list(p.terms).filter(isTerm), ...courses.map(c => c.term)])].sort((a, b) => a - b);
  const targets = {};
  for (const k of Object.keys(p.targets || {})) if (known.has(k)) targets[k] = num(p.targets[k], 200);
  const cur = p.cur === 99 || (terms.includes(p.cur) && p.cur % 1 === 0) ? p.cur : nowSem(year);
  return { v: 1, blankStart: 1, name: str(p.name, 60), prog: p.prog, year, cur, terms, courses, targets, custom, goals, touched: 1, t: 0 };
}
