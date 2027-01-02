// Everything that changes a plan. Each function edits the draft it is given;
// usePlan passes in a copy, so the previous plan stays intact for undo.
import { CAT, creditOf } from '../data/catalogue.js';
import { samplePath } from '../data/programmes.js';
import { MINORS } from '../data/minors.js';
import { createEngine, inList } from './engine.js';
import { nowSem, real, total, uid } from './format.js';

const SLOT = { hse: 'HSS elective', sci: 'Science basket course', bse: 'Basic science elective', ma: 'Mathematics basket course', mat: 'Materials basket course', opc: 'Open project course', oe: 'Open elective', csb: 'CSE basket course', th: 'Theory basket course', sy: 'Systems basket course', da: 'Design/Applications course', md: 'Materials/Devices course', ci: 'Circuits course', mf: 'Manufacturing course', de: 'Discipline elective', x: 'Additional course' };

const make = (plan, code, term, b, extra) => ({ id: uid(), ph: 0, code, title: CAT[code]?.title || '', cr: creditOf(code, plan.year), term, b, goal: '', kind: code === 'IN498' ? 'ext' : 'course', plat: '', okd: 0, ...extra });
const slot = (b, term, cr, extra) => ({ id: uid(), ph: 1, code: '', title: SLOT[b] || 'Course to choose', cr, term, b, goal: '', kind: b === 'opc' ? 'project' : 'course', plat: '', okd: 0, ...extra });

export const freshPlan = (prog, year) => ({ v: 1, blankStart: 1, name: '', prog, year, cur: nowSem(year), terms: [1, 2, 3, 4, 5, 6, 7, 8], courses: [], targets: {}, custom: [], goals: [], touched: 0, t: 0 });

// mode: 'path' (sample path with slots), 'core' (compulsory courses only) or 'none'
export function startAgain(plan, mode) {
  plan.goals = []; plan.targets = {}; plan.courses = [];
  if (mode === 'none') return;
  const { baskets } = createEngine(plan), path = samplePath(plan.prog, plan.year), CR = { ma: 2, mat: 3 };
  for (const s in path) for (const k of path[s]) {
    const m = k.match(/^@(\w+)(?::(\d))?/);
    if (m) { if (mode === 'path') plan.courses.push(slot(m[1], +s, +(m[2] || CR[m[1]] || 4))); continue; }
    const b = baskets.find(b => b.req.includes(k)) || (mode === 'path' && baskets.find(b => b.list.includes(k)));
    if (b) plan.courses.push(make(plan, k, +s, b.id));
  }
}

// Switch programme or year, keeping the student's courses and re-sorting any that no longer fit
export function retarget(plan, prog, year) {
  if (year !== plan.year) plan.cur = nowSem(year);
  plan.prog = prog; plan.year = year; plan.targets = {};
  plan.goals = plan.goals.filter(g => MINORS[g]?.not !== prog);
  const old = plan.courses;
  plan.courses = [];
  const { basket, fits, suggest } = createEngine(plan); // reads plan.courses live as they are put back
  for (const c of old) {
    if (c.goal && !plan.goals.includes(c.goal)) c.goal = '';
    const b = basket(c.b);
    if (c.ph) { if (b) plan.courses.push(c); continue; }
    if (!b || (b.id !== 'oe' && b.id !== 'x' && !b.custom && !fits(c, b))) c.b = suggest(c, c.id);
    plan.courses.push(c);
  }
}

// Save a course from the dialog. A new one uses up a matching empty slot, so credits
// aren't counted twice. Returns true when it filled a slot.
export function saveCourse(plan, id, fields) {
  const old = plan.courses.find(c => c.id === id);
  if (old) { Object.assign(old, fields, { ph: 0 }); return false; }
  // a minor's course takes a slot reserved for that minor first, then an unreserved one
  const s = plan.courses.filter(c => c.ph && c.b === fields.b && (c.goal === fields.goal || !c.goal) && +c.cr === +fields.cr)
    .sort((a, b) => (b.goal === fields.goal) - (a.goal === fields.goal) || Math.abs(a.term - fields.term) - Math.abs(b.term - fields.term))[0];
  if (s) Object.assign(s, fields, { ph: 0 });
  else plan.courses.push({ id: uid(), ph: 0, ...fields });
  return !!s;
}

// Would this course, not yet counted toward anything, help a minor that still needs courses?
function helps(plan, engine, c, g) {
  if (!engine.qualifies(c, g) || engine.goalState(g).done) return false;
  const trial = { ...c, id: '', b: 'x', goal: g };
  plan.courses.push(trial);
  const ok = engine.goalState(g).cnt.includes(trial);
  plan.courses.pop();
  return ok;
}

// Where a new course goes: {b, goal}. One that fits the base degree stays there. Otherwise it
// counts toward the first minor it helps, as a shared open elective if there is room for one.
function place(plan, engine, c) {
  const b = engine.suggest(c);
  const goal = (b === 'oe' || b === 'x') && plan.goals.find(g => helps(plan, engine, c, g));
  if (!goal) return { b, goal: '' };
  const reserved = plan.courses.filter(s => s.ph && s.goal === goal && +s.cr === +c.cr).map(s => s.b);
  if (reserved.length) return { b: reserved.includes('oe') ? 'oe' : 'x', goal };
  return { b: b === 'oe' && engine.sharedOE().size < 2 ? 'oe' : 'x', goal };
}

// Start a minor or honours, counting the courses already in the plan that qualify.
// They keep their baskets, so at most two open electives are counted.
export function addGoal(plan, g) {
  if (plan.goals.includes(g)) return;
  plan.goals.push(g);
  const engine = createEngine(plan);
  for (const c of real(plan.courses).sort((a, b) => a.term - b.term)) {
    if (c.goal || !(c.b === 'x' || (c.b === 'oe' && engine.sharedOE().size < 2))) continue;
    if (helps(plan, engine, c, g)) c.goal = g;
  }
}

// Bring in courses from the ims (rows from reviewPortal), oldest first so that earlier
// courses fill the baskets first. Courses already in the plan keep their basket and minor.
export function importCourses(plan, rows, year, cur) {
  if (year !== plan.year) retarget(plan, plan.prog, year);
  plan.cur = cur;
  plan.terms = [...new Set([...plan.terms, ...rows.map(r => r.term), ...(cur === 99 ? [] : [cur])])].sort((a, b) => a - b);
  const engine = createEngine(plan); // reads plan.courses live as they are added
  let added = 0, updated = 0;
  for (const { match, code, title, cr, term, kind } of [...rows].sort((a, b) => a.term - b.term)) {
    const old = match && plan.courses.find(c => c.id === match);
    if (old) { Object.assign(old, { code, title, cr, term }); updated++; continue; }
    const c = { code, title, cr, term, kind, plat: '', okd: 0 };
    saveCourse(plan, null, { ...c, ...place(plan, engine, c) });
    added++;
  }
  return { added, updated };
}
export const deleteCourse = (plan, id) => { plan.courses = plan.courses.filter(c => c.id !== id); };
export const moveCourse = (plan, id, term) => { const c = plan.courses.find(c => c.id === id); if (c) c.term = term; };

// Reserve slots for what a minor or honours still needs
export function fillGoal(plan, g) {
  const { goalState, sharedOE } = createEngine(plan), M = MINORS[g] || {}, st = goalState(g);
  let left = 20 - st.cr - st.slots, share = 2 - sharedOE().size;
  const later = plan.terms.filter(t => t % 1 === 0 && t >= plan.cur), load = t => total(plan.courses.filter(c => c.term === t));
  const lightest = () => (later.length ? later : [8]).reduce((a, t) => (load(t) < load(a) ? t : a));
  // compulsory courses for the minor go in first
  const compulsory = M.waive === plan.prog ? [] : (M.req || []).filter(k => !plan.courses.some(c => inList(c, [k])));
  const oes = plan.courses.filter(c => c.ph && c.b === 'oe' && !c.goal && c.term >= plan.cur);
  while (left > 0) {
    const k = compulsory.shift();
    let c = share > 0 && oes.shift();
    if (c) {
      share--; c.goal = g;
      if (k) Object.assign(c, { ph: 0, code: k, title: CAT[k].title, cr: creditOf(k, plan.year) });
    } else {
      c = k ? make(plan, k, lightest(), 'x', { goal: g }) : slot('x', lightest(), Math.min(4, left), { goal: g, title: 'Minor or honours course' });
      plan.courses.push(c);
    }
    left -= +c.cr;
  }
}
export function dropGoal(plan, g) {
  plan.goals = plan.goals.filter(x => x !== g);
  plan.courses = plan.courses.filter(c => !(c.goal === g && c.ph && c.b === 'x'));
  for (const c of plan.courses) if (c.goal === g) c.goal = '';
}

export const addTerm = (plan, t) => { plan.terms = [...plan.terms, t].sort((a, b) => a - b); };
export function dropTerm(plan, t) {
  plan.terms = plan.terms.filter(x => x !== t);
  if (plan.cur !== 99 && !plan.terms.includes(plan.cur)) plan.cur = 8;
}

export const addBasket = (plan, name, target) => { plan.custom.push({ id: 'c' + uid(), name, target }); };
export function dropBasket(plan, id) {
  plan.custom = plan.custom.filter(c => c.id !== id);
  delete plan.targets[id];
  for (const c of plan.courses) if (c.b === id) c.b = 'x';
}
export function setTarget(plan, id, n) {
  const own = plan.custom.find(c => c.id === id);
  if (own) own.target = n;
  else if (n === createEngine(plan).basket(id).base) delete plan.targets[id];
  else plan.targets[id] = n;
}

// A new course goes in the semester last used, beginning with the first
export function blankCourse(plan, extra) {
  const t = real(plan.courses).at(-1)?.term;
  return { id: uid(), code: '', title: '', cr: 4, term: plan.terms.includes(t) ? t : plan.terms[0], b: 'oe', kind: 'course', goal: '', plat: '', okd: 0, ...extra };
}
