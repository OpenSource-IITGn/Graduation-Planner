import { describe, expect, it } from 'vitest';
import { CAT } from '../src/data/catalogue.js';
import { PROGRAMMES, samplePath } from '../src/data/programmes.js';
import { MINORS } from '../src/data/minors.js';
import * as actions from '../src/lib/actions.js';
import { createEngine } from '../src/lib/engine.js';
import { planFileName, readPlanFile, writePlanFile } from '../src/lib/planFile.js';

const planned = (prog, year, mode) => { const p = actions.freshPlan(prog, year); p.cur = 1; actions.startAgain(p, mode); return p; };
const everyStart = Object.entries(PROGRAMMES).flatMap(([prog, p]) => [2022, 2023, 2024, 2025, 2026].filter(y => y >= p.from).map(y => [prog, y]));
const withoutIds = p => ({ ...p, t: 0, touched: 0, courses: p.courses.map(({ id, ...c }) => c) });

describe('rules data', () => {
  it.each(everyStart)('%s %i uses only catalogue courses', (prog, year) => {
    const codes = [...createEngine(actions.freshPlan(prog, year)).baskets.flatMap(b => [...b.req, ...b.list]), ...Object.values(samplePath(prog, year)).flat().filter(k => !k.startsWith('@'))];
    expect(codes.filter(k => !CAT[k])).toEqual([]);
  });
  it('minors use only catalogue courses', () => {
    expect(Object.values(MINORS).flatMap(m => [...(m.req || []), ...(m.list || [])]).filter(k => !CAT[k])).toEqual([]);
  });
});

describe('plans', () => {
  it.each(everyStart)('%s %i: compulsory-only plan misses nothing compulsory', (prog, year) => {
    const e = createEngine(planned(prog, year, 'core'));
    expect(e.baskets.flatMap(e.missing)).toEqual([]);
  });
  it('a new course fills a matching slot', () => {
    const p = planned('EE', 2024, 'path'), n = p.courses.length;
    expect(actions.saveCourse(p, 'new', { code: 'EE605', title: 'Digital Image Processing', cr: 4, b: 'de', goal: '', term: 7, kind: 'course' })).toBe(true);
    expect(p.courses.length).toBe(n);
  });
  it('shares at most two open electives with a minor', () => {
    const p = planned('EE', 2024, 'path');
    p.goals.push('cse'); actions.fillGoal(p, 'cse');
    const e = createEngine(p), s = e.goalState('cse');
    expect(s.cnt.filter(c => c.b === 'oe')).toHaveLength(2);
    expect(s.cr + s.slots).toBeGreaterThanOrEqual(20);
  });
  it('flags a semester above 32 credits', () => {
    const p = planned('CS', 2025, 'core');
    for (const c of p.courses) c.term = 1;
    expect(createEngine(p).checks().some(c => c.stop && c.text.includes('stops at 32'))).toBe(true);
  });
});

describe('plan files', () => {
  it('come back the same', () => {
    const p = planned('ME', 2025, 'path');
    p.name = 'Round trip'; p.goals.push('rob'); p.targets.oe = 12;
    actions.addTerm(p, 4.5);
    expect(withoutIds(readPlanFile(writePlanFile(p)))).toEqual(withoutIds(p));
  });
  it('keep courses in custom baskets', () => {
    const p = planned('CS', 2024, 'none');
    actions.addBasket(p, 'Mine', 8);
    actions.saveCourse(p, 'new', { code: 'CS432', title: 'Databases', cr: 4, b: p.custom[0].id, goal: '', term: 1, kind: 'course' });
    const q = readPlanFile(writePlanFile(p));
    expect(q.courses[0].b).toBe(q.custom[0].id);
  });
  it('accept a course with no ph field and repair bad values', () => {
    const q = readPlanFile(JSON.stringify({ type: 'gradplan', plan: { v: 1, prog: 'EE', year: 2024, cur: 6, courses: [{ code: 'es 245', cr: 'x', term: 'y', b: 'nope', kind: '?' }] } }));
    expect(q.courses[0]).toMatchObject({ ph: 0, code: 'ES245', cr: 0, term: 1, b: 'x', kind: 'course' });
  });
  it.each(['', '{}', '[]', '{"type":"gradplan"}', '{"type":"gradplan","plan":{"v":1,"prog":"toString","courses":[]}}'])('reject %s', text => {
    expect(() => readPlanFile(text)).toThrow('not a plan file');
  });
  it('get a safe name', () => {
    expect(planFileName({ name: "Asha's plan" })).toBe('Ashas plan.gradplan.json');
  });
});

describe('basket for a course entered in the dialog', () => {
  const course = code => ({ code, title: CAT[code].title, cr: 4, kind: 'course' });
  it('moves an existing course to the basket of the new one', () => {
    const e = createEngine(actions.freshPlan('EE', 2024)), core = e.basket('dc').req[0];
    expect(e.basketFor(course(core), { id: 'a', b: 'oe' })).toBe('dc');
  });
  it('keeps a slot basket the course can go in', () => {
    const e = createEngine(actions.freshPlan('EE', 2024));
    expect(e.basketFor(course('EE605'), { id: 'a', ph: 1, b: 'oe' })).toBe('oe');
  });
  it('leaves a slot basket for a compulsory course', () => {
    const e = createEngine(actions.freshPlan('EE', 2024)), core = e.basket('dc').req[0];
    expect(e.basketFor(course(core), { id: 'a', ph: 1, b: 'oe' })).toBe('dc');
  });
});
