import { describe, expect, it } from 'vitest';
import { CAT } from '../src/data/catalogue.js';
import { PROGRAMMES, samplePath } from '../src/data/programmes.js';
import { MINORS } from '../src/data/minors.js';
import * as actions from '../src/lib/actions.js';
import { createEngine } from '../src/lib/engine.js';
import { admissionYear, currentAfter, parsePortal, reviewPortal } from '../src/lib/portal.js';
import { total } from '../src/lib/format.js';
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

describe('courses pasted from the portal', () => {
  const PAGE = [
    ['2026-2027 Semester I', 'CS 329', 'Foundations of AI: Multiagent Systems', '4', 'A'],
    ['2026-2027 Semester I', 'CS 499-I', 'Project Course', '4', 'A'],
    ['2026-2027 Semester I', 'CS 613', 'Natural Language Processing', '4', 'A-'],
    ['2026-2027 Semester I', 'IN 105', 'Comprehensive Viva Voce', '0', 'P'],
    ['2025-2026 Summer Term', 'HS 326', 'Harappan Civilization', '4', 'B'],
    ['2025-2026 Semester II', 'CS 201', 'Theory of Computing', '4', 'A'],
    ['2025-2026 Semester I', 'CS 201', 'Theory of Computing', '4', 'F'],
    ['2024-2025 Semester I', 'FP 100', 'Foundation Programme', '4', 'P'],
    ['2024-2025 Semester I', 'PE 101', 'Physical Education', '0', 'P'],
  ];
  const text = (cell, row) => PAGE.map(r => r.join(cell)).join(row);
  const run = (plan, pasted) => {
    const { rows } = parsePortal(pasted), year = admissionYear(rows, plan.year), all = reviewPortal(plan, rows, year);
    return { all, result: actions.importCourses(plan, all.filter(r => r.on), year, currentAfter(plan, all, year)) };
  };
  const empty = (year = 2024) => ({ ...actions.freshPlan('CS', year), cur: 5 });
  const find = (p, code) => p.courses.find(c => c.code === code);

  it.each([['tabs', '\t', '\n'], ['lines', '\n', '\n'], ['spaces', ' ', '\n'], ['one line', ' ', ' ']])('reads rows separated by %s', (_, cell, row) => {
    const { rows, unread } = parsePortal('Academic Period\tCourse No\n' + text(cell, row));
    expect(unread).toEqual([]);
    expect(rows.map(r => [r.code, r.title, String(r.cr), r.grade])).toEqual(PAGE.map(r => [r[1].replace(' ', ''), ...r.slice(2)]));
  });
  it('places courses by academic year and basket, and leaves out the viva and failed attempts', () => {
    const p = empty();
    expect(run(p, text('\t', '\n')).result).toEqual({ added: 7, updated: 0 });
    expect(find(p, 'CS329')).toMatchObject({ term: 5, b: 'dc' });
    expect(find(p, 'CS499-I')).toMatchObject({ term: 5, b: 'opc', kind: 'project' });
    expect(find(p, 'CS613')).toMatchObject({ b: 'de' });
    expect(find(p, 'HS326')).toMatchObject({ term: 4.5, b: 'hse' });
    expect(find(p, 'FP100')).toMatchObject({ term: 1, b: 'fp' });
    expect(p.courses.filter(c => c.code === 'CS201').map(c => c.term)).toEqual([4]);
    expect(find(p, 'IN105')).toBeUndefined();
    expect(p.terms).toContain(4.5);
    expect(p.cur).toBe(6);
  });
  it('corrects the admission year from the Foundation Programme', () => {
    const p = empty(2025);
    run(p, text('\t', '\n'));
    expect([p.year, find(p, 'FP100').term]).toEqual([2024, 1]);
  });
  it('changes nothing when pasted again', () => {
    const p = empty();
    run(p, text('\t', '\n'));
    const before = structuredClone(p.courses);
    expect(run(p, text('\t', '\n')).result).toEqual({ added: 0, updated: 0 });
    expect(p.courses).toEqual(before);
  });
  it('moves planned courses and fills slots instead of adding duplicates', () => {
    const p = planned('CS', 2024, 'path'), n = p.courses.length;
    p.courses.find(c => c.code === 'CS329').term = 7;
    run(p, text('\t', '\n'));
    expect(find(p, 'CS329').term).toBe(5);
    expect(p.courses).toHaveLength(n);
  });
  it('keeps ungraded courses and stays in their semester', () => {
    const p = { ...empty(), cur: 4 };
    run(p, '2026-2027 Semester I\tCS 330\tOperating Systems\nNote:\n1. Please note');
    expect(find(p, 'CS330')).toMatchObject({ cr: 4, term: 5 });
    expect(p.cur).toBe(5);
  });
  it.each(['CS232(N)', 'CS 232 (N)', 'CS 232(n)'])('reads %s as CS232', code => {
    for (const cell of ['\t', '\n', ' ']) {
      const { rows, unread } = parsePortal(['2025-2026 Semester II', code, 'Some Course (N)', '4', 'A'].join(cell));
      expect(unread).toEqual([]);
      expect(rows).toMatchObject([{ code: 'CS232', title: 'Some Course (N)', cr: 4, grade: 'A' }]);
    }
  });
  it('treats only F as a fail', () => {
    const on = grade => reviewPortal(empty(), parsePortal(`2026-2027 Semester I\tCS 330\tOperating Systems\t4\t${grade}`).rows, 2024)[0].on;
    expect(['A+', 'C-', 'D', 'E', 'P', 'F'].map(on)).toEqual([true, true, true, true, true, false]);
  });
  it('reports what it cannot read', () => {
    expect(parsePortal('2026-2027 Semester IV\tCS 330\tOperating Systems\t4\tA').unread).toHaveLength(1);
    expect(parsePortal('2026-2027 Semester I\tCS 330\tOperating Systems\t4\tA\nCS 331\tComputer Networks').unread).toEqual(['CS 331 Computer Networks']);
    expect(parsePortal('hello')).toEqual({ rows: [], unread: [] });
  });
});

describe('minors and pasted courses', () => {
  const CSE = ['ES 242', 'CS 330', 'CS 331', 'CS 329', 'CS 201'];
  const empty = (prog = 'ME') => ({ ...actions.freshPlan(prog, 2024), cur: 3 });
  const paste = (p, codes) => {
    const text = codes.map((c, i) => `${2025 + (i >> 2)}-${2026 + (i >> 2)} Semester ${i % 4 > 1 ? 'II' : 'I'}\t${c}\tTitle ${c}\t4\tA`).join('\n');
    actions.importCourses(p, reviewPortal(p, parsePortal(text).rows, 2024).filter(r => r.on), 2024, 6);
    return p;
  };
  const state = (p, g) => createEngine(p).goalState(g);

  it('count pasted courses toward a minor already added', () => {
    const p = empty();
    actions.addGoal(p, 'cse'); paste(p, CSE);
    expect(state(p, 'cse')).toMatchObject({ cr: 20, done: true, out: [] });
    expect(p.courses.filter(c => c.b === 'oe')).toHaveLength(2);
  });
  it('fill the slots reserved for the minor', () => {
    const p = empty();
    actions.addGoal(p, 'cse'); actions.fillGoal(p, 'cse'); paste(p, CSE);
    expect(state(p, 'cse')).toMatchObject({ cr: 20, slots: 0, out: [] });
    expect(p.courses).toHaveLength(5);
  });
  it('fill reserved slots that are open electives', () => {
    const p = planned('ME', 2024, 'path'), n = p.courses.length;
    actions.addGoal(p, 'cse'); actions.fillGoal(p, 'cse');
    const extra = p.courses.length - n;
    paste(p, CSE);
    expect(state(p, 'cse')).toMatchObject({ cr: 20, slots: 0, out: [] });
    expect(p.courses).toHaveLength(n + extra);
  });
  it('use up empty open electives when no slots are reserved', () => {
    const p = planned('ME', 2024, 'path');
    actions.addGoal(p, 'cse'); paste(p, CSE);
    expect(state(p, 'cse').cr).toBe(20);
    expect(total(p.courses.filter(c => c.b === 'oe'))).toBe(16);
  });
  it('count courses already in the plan when a minor is added, sharing at most two open electives', () => {
    const p = paste(empty(), CSE), baskets = p.courses.map(c => c.b);
    actions.addGoal(p, 'cse');
    const s = state(p, 'cse');
    expect(s.cnt.filter(c => c.b === 'oe')).toHaveLength(2);
    expect(s.cr).toBe(8 + 4 * baskets.filter(b => b === 'x').length);
    expect(s.out).toEqual([]);
    expect(p.courses.map(c => c.b)).toEqual(baskets);
  });
  it('leave base courses, other subjects and honours alone', () => {
    const p = empty();
    actions.addGoal(p, 'hon'); actions.addGoal(p, 'cse'); paste(p, ['ME 206', 'ES 214', 'MA 202', 'CS 330']);
    expect(p.courses.filter(c => c.goal).map(c => [c.code, c.goal])).toEqual([['CS330', 'cse']]);
  });
  it('count each course toward one minor only', () => {
    const p = empty('CE');
    actions.addGoal(p, 'cse'); actions.addGoal(p, 'ai'); paste(p, [...CSE, 'CS 303', 'ES 335']);
    expect(state(p, 'cse').cr).toBe(20);
    expect(state(p, 'ai').cr).toBe(8);
    expect(createEngine(p).sharedOE().size).toBe(2);
  });
  it('do not take Materials courses for Management', () => {
    const p = empty('EE');
    actions.addGoal(p, 'mgmt'); paste(p, ['MSE 605', 'MSE 632']);
    expect(p.courses.every(c => !c.goal)).toBe(true);
  });
  it('keep a course the student took off the minor when pasted again', () => {
    const p = empty();
    actions.addGoal(p, 'cse'); paste(p, CSE);
    p.courses[0].goal = '';
    paste(p, CSE);
    expect(p.courses[0].goal).toBe('');
  });
});
