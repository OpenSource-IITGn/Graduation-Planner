// Reads a plan and answers questions about it. Nothing in here changes the plan;
// see actions.js for that. Create a new engine whenever the plan changes.
import { CAT } from '../data/catalogue.js';
import { PROGRAMMES, basketsFor } from '../data/programmes.js';
import { MINORS, THEMES } from '../data/minors.js';
import { PLATFORMS, norm, platOf, real, showCode, termName, total, isTBD } from './format.js';

// Titles match too, so a course that later gets a new code is still recognised
const plain = t => norm(String(t || '').replace(/\s\([A-Z]+ \d+\)$/, ''));
export const inList = (c, list) =>
  !c.ph && (list.includes(c.code) || (!!c.title && list.some(k => CAT[k] && plain(CAT[k].title) === plain(c.title))));

export const goalName = g => (g === 'hon' ? 'Honours' : MINORS[g] ? 'Minor in ' + MINORS[g].name : g);

const fits = (c, b) =>
  b.any || b.id === 'x' || b.custom || inList(c, b.list) || b.pre.some(p => c.code.startsWith(p)) || c.kind === 'project' || c.kind === 'ext';

function buildBaskets(plan) {
  const baskets = [
    ...basketsFor(plan.prog, plan.year),
    ...plan.custom.map(c => ({ ...c, g: 'x', list: [], pre: [], req: [], custom: 1 })),
    { id: 'x', name: 'Additional credits (minors, honours, extra)', g: 'x', target: 0, list: [], pre: [], req: [], any: 1 },
  ];
  for (const b of baskets) {
    b.base = b.target;
    if (plan.targets[b.id] != null) b.target = plan.targets[b.id];
  }
  return baskets;
}

export function createEngine(plan) {
  const baskets = buildBaskets(plan);
  const programme = PROGRAMMES[plan.prog];
  const cap = programme.cap;
  const basket = id => baskets.find(b => b.id === id);
  const inBasket = id => plan.courses.filter(c => c.b === id);
  const missing = b => {
    const have = real(inBasket(b.id));
    return b.req.filter(k => !have.some(c => inList(c, [k])));
  };
  const statusOf = c => (c.ph ? 'slot' : c.term < plan.cur ? 'done' : c.term === plan.cur ? 'now' : 'plan');

  // Credits by status, never more than `limit` in all
  function split(courses, limit) {
    let left = limit;
    const o = {};
    for (const s of ['done', 'now', 'plan', 'slot']) {
      const v = Math.min(left, total(courses.filter(c => statusOf(c) === s)));
      o[s] = v;
      left -= v;
    }
    return o;
  }

  // Best basket for a course: compulsory first, then the first eligible basket with room,
  // then open electives, then additional
  function suggest(c, skip) {
    const room = b => total(inBasket(b.id).filter(x => !x.ph && x.id !== skip)) < b.target;
    const compulsory = baskets.find(b => inList(c, b.req));
    if (compulsory) return compulsory.id;
    if (c.kind === 'project' || c.kind === 'ext') return room(basket('opc')) ? 'opc' : room(basket('oe')) ? 'oe' : 'x';
    const used = total(real(plan.courses).filter(x => x.id !== skip && basket(x.b)?.strict && ['project', 'online'].includes(x.kind)));
    const shut = b => c.kind === 'online' && b.strict && (cap.online === 0 || (cap.both && used + +c.cr > cap.both));
    const b = baskets.find(b => !b.any && !b.custom && !shut(b) && room(b) && (inList(c, b.list) || b.pre.some(p => c.code.startsWith(p))));
    return b ? b.id : room(basket('oe')) ? 'oe' : 'x';
  }

  // Basket for a course entered in the dialog. An empty slot keeps its own basket
  // if the course can go there, unless the course is compulsory somewhere else
  function basketFor(c, entry) {
    const best = suggest(c, entry.id), own = entry.ph && basket(entry.b);
    return own && fits(c, own) && !inList(c, basket(best).req) ? own.id : best;
  }

  // What the advisories say about an online course in this place. Returns [verdict, text]: ok, no or ask
  function onlineRule(c) {
    const b = basket(c.b), own = programme.name, M = MINORS[c.goal];
    if (c.goal && M?.nptel) {
      if (platOf(c) !== 'nptel') return ['no', `Only Swayam-NPTEL courses can count toward the ${M.name} minor.`];
      return ['ok', c.goal === 'data'
        ? 'Up to 4 credits of Swayam-NPTEL courses can count toward the Data Analytics minor. Confirm the course with the CSE department.'
        : 'Swayam-NPTEL courses can count toward the CSE minor as one of its free-choice courses, not as its compulsory or core courses.'];
    }
    if (c.goal) return ['ask', `The advisories do not say whether online courses count toward ${goalName(c.goal) === 'Honours' ? 'honours' : 'this minor'}. Ask the department first.`];
    if (b?.strict && cap.online === 0) return ['no', `Online courses do not count as ${own} electives.`];
    if (b?.strict && cap.both) return ['ok', `Online and project courses together can give at most ${cap.both} ${own} elective credits.`];
    return ['ask', `The advisories do not say whether online courses count toward ${b ? b.name : 'this basket'}. Get approval from the academic office first.`];
  }
  const needsApproval = c => c.kind === 'online' && !c.okd && onlineRule(c)[0] === 'ask';

  // ---------- minors and honours ----------
  // At most two open electives may be shared, across every minor and honours together (Advisory 13, C)
  const sharedOE = () => new Set(
    plan.courses.filter(c => c.b === 'oe' && plan.goals.includes(c.goal))
      .sort((a, b) => (a.ph || 0) - (b.ph || 0) || a.term - b.term).slice(0, 2).map(c => c.id));

  // Is this one of the minor's own courses? Honours has no list, so nothing qualifies by itself
  const qualifies = (c, g) => {
    const M = MINORS[g] || {};
    return !c.ph && ((!!M.list && inList(c, M.list)) || (!!M.pre && /^[A-Z]*/.exec(c.code)[0] === M.pre));
  };

  function goalState(g) {
    const M = MINORS[g] || {}, shared = sharedOE(), cnt = [], out = [];
    let proj = 0, onl = 0, opt = 0;
    for (const c of plan.courses.filter(c => c.goal === g).sort((a, b) => a.term - b.term)) {
      let why = '';
      if (c.b !== 'x' && c.b !== 'oe') why = 'it already fills a base BTech basket';
      else if (c.b === 'oe' && !shared.has(c.id)) why = 'only two open electives can be shared with minors and honours';
      else if (!c.ph) {
        const listed = !M.list || inList(c, M.list) || (M.pre && c.code.startsWith(M.pre));
        if (c.kind === 'project') {
          if (M.proj && proj + +c.cr > M.proj) why = `at most ${M.proj} project credits count`;
          else if (M.only && !M.proj && !c.okd) why = 'project courses are not on the approved list';
          else proj += +c.cr;
        } else if (c.kind === 'special' && g === 'rob') {
          if (proj + +c.cr > 8) why = 'at most 8 project or special topics credits count';
          else proj += +c.cr;
        } else if (M.only && !listed && !c.okd) why = 'it is not on the approved list';
        else if (M.most && inList(c, M.most[1]) && ++opt > M.most[0]) why = `at most ${M.most[0]} courses from that list count`;
        if (!why && c.kind === 'online' && M.nptel && platOf(c) !== 'nptel') why = 'only Swayam-NPTEL online courses can count toward it';
        if (!why && c.kind === 'online' && M.online && (onl += +c.cr) > M.online) why = `at most ${M.online} online credits count`;
      }
      if (why) out.push([c, why]); else cnt.push(c);
    }
    // for the CSE minor, online courses fill only the free-choice part
    const campus = c => !(g === 'cse' && c.kind === 'online');
    const got = real(cnt), rules = [], waived = M.waive === plan.prog;
    for (const k of M.req || []) if (!waived) rules.push([real(plan.courses).some(c => campus(c) && inList(c, [k])), 'Compulsory: ' + (isTBD(k) ? '' : showCode(k) + ' ') + CAT[k].title]);
    for (const [n, l, q] of M.any || []) { const h = got.filter(c => campus(c) && inList(c, l)).length; rules.push([h >= q, `At least ${q} from ${n} (${h} so far)`]); }
    if (M.min) { const h = total(got.filter(c => inList(c, M.min[1]))); rules.push([h >= M.min[0], `At least ${M.min[0]} credits from the listed courses (${h} so far)`]); }
    if (M.themes) { const h = Object.values(THEMES).filter(l => got.some(c => inList(c, l))).length; rules.push([h >= 2, `Courses from at least 2 of the 4 themes (${h} so far)`]); }
    if (g === 'hon') rules.push([got.some(c => c.kind === 'project'), `At least one project course in ${programme.name}, besides the open project`]);
    const cr = total(got);
    rules.unshift([cr >= 20, `20 credits beyond the base BTech (${cr} so far)`]);
    return { cr, slots: total(cnt.filter(c => c.ph)), cnt, out, rules, M, done: rules.every(r => r[0]) };
  }

  // ---------- totals ----------
  function totals() {
    const need = baskets.reduce((s, b) => s + b.target, 0), S = { done: 0, now: 0, plan: 0, slot: 0 };
    for (const b of baskets) if (b.id !== 'x') { const o = split(inBasket(b.id), b.target); for (const k in S) S[k] += o[k]; }
    const R = real(plan.courses), finished = R.filter(c => statusOf(c) === 'done');
    const doneAll = total(finished), extraDone = total(finished.filter(c => c.b === 'x'));
    return {
      need, S, doneAll, extraDone,
      surplus: Math.max(0, doneAll - extraDone - S.done),
      extra: total(real(inBasket('x'))),
      chosen: S.done + S.now + S.plan,
      online: total(R.filter(c => c.kind === 'online')),
    };
  }

  // ---------- checks ----------
  // Each: kind ('bad' or ''), text, open ({course} or {basket}), stop (keeps the plan from being complete)
  function checks() {
    const out = [], R = real(plan.courses);
    const add = (kind, text, open, stop = kind === 'bad') => out.push({ kind, text, open, stop });
    if (!plan.courses.length) {
      add('', 'Nothing to check yet. Problems such as missing compulsory courses or an overloaded semester will show here as you add courses.');
      return out;
    }
    let absent = 0;
    for (const c of R) if (c.code && c.code !== 'IN498' && R.find(x => x.code === c.code) !== c) add('bad', `${showCode(c.code)} is in the plan twice.`, { course: c.id });
    for (const b of baskets) {
      const cs = real(inBasket(b.id)), here = { basket: b.id }, n = total(cs);
      absent += missing(b).length;
      if (b.id !== 'x' && n > b.target) add('bad', `${b.name}: ${n - b.target} credits over the ${b.target} required. The surplus does not count here. Move a course to open electives or additional credits.`, here, false);
      if (b.one && n && !cs.some(c => inList(c, b.one))) add('', `Your programme needs one Science basket course from: ${b.one.map(showCode).join(', ')}.`, here, true);
      for (const c of cs) if (!c.okd && !fits(c, b)) add('bad', `${c.code ? showCode(c.code) : c.title} is not on the advisory's list for ${b.name}. If it is approved, tick that on the course.`, { course: c.id });
      const ext = total(cs.filter(c => c.kind === 'ext'));
      if (ext && !['oe', 'opc', 'hse', 'x'].includes(b.id)) add('bad', `External exposure can count only toward open electives, the open project or HSS electives, not ${b.name}.`, here);
      if (b.max498 && ext > b.max498) add('bad', `${b.name}: at most ${b.max498} external exposure credits count.`, here);
    }
    const D = R.filter(c => basket(c.b)?.strict), pr = total(D.filter(c => c.kind === 'project')), on = total(D.filter(c => c.kind === 'online'));
    if (cap.both && pr + on > cap.both) add('bad', `Project and online courses can give at most ${cap.both} discipline elective credits. You have ${pr + on}.`);
    if (cap.proj != null && pr > cap.proj) add('bad', cap.proj ? `Project courses can give at most ${cap.proj} discipline elective credits. You have ${pr}.` : 'Project courses do not count as Electrical electives.');
    if (cap.online === 0 && on) add('bad', `Online ${cap.pre} courses do not count as discipline electives.`);
    const ask = R.filter(needsApproval);
    if (ask.length) add('', `${ask.map(c => c.title || showCode(c.code)).join('; ')}: the advisories do not say whether online courses count here. Get approval, then tick it on the course.`, { course: ask[0].id });
    const ap = total(R.filter(c => c.kind === 'project'));
    if (ap > 16) add('bad', `${ap} project credits planned. At most 16 count toward graduation.`);
    const ex = total(R.filter(c => c.kind === 'ext'));
    if (ex > 16) add('bad', `${ex} external exposure credits planned. At most 16 count.`);
    for (const t of plan.terms) {
      const n = total(plan.courses.filter(c => c.term === t));
      if (t % 1 && n > 10) add('bad', `${termName(t)} has ${n} credits. The summer limit is 10.`);
      else if (n > 32) add('bad', `${termName(t)} has ${n} credits. Even an approved overload stops at 32.`);
      else if (n > 28) add('bad', `${termName(t)} has ${n} credits. Above 28 you need a CPI of 7.0 or more, your advisor's recommendation and SAPC approval.`, undefined, false);
    }
    const past = plan.courses.filter(c => c.ph && c.term < plan.cur);
    if (past.length) add('bad', `${past.length} slot${past.length > 1 ? 's' : ''} in finished semesters still empty. Enter what you took, or move the slot to a later semester.`, { course: past[0].id });
    for (const g of plan.goals) for (const [c, why] of goalState(g).out)
      add('bad', `${c.ph ? 'A slot' : c.code ? showCode(c.code) : c.title} does not count toward your ${g === 'hon' ? 'honours' : goalName(g).replace('Minor', 'minor')}: ${why}.`, { course: c.id }, false);
    if (absent) add('', `${absent} compulsory course${absent > 1 ? 's are' : ' is'} not in your plan yet. Open a core basket to see which.`, undefined, true);
    const open = baskets.filter(b => b.target && !b.req.length).map(b => [b, b.target - total(real(inBasket(b.id)))]).filter(x => x[1] > 0);
    if (open.length) add('', `Still to choose: ${open.map(([b, n]) => `${b.name} (${n} credits)`).join('; ')}.`);
    if (plan.prog === 'CS' && plan.year >= 2025) add('', 'Advisory 13 disagrees with itself for CSE from AY 2025-26: its text says 30 elective credits, its credit table says 32. This plan uses 32. Check with your department, then edit the CSE electives basket if it is 30.', { basket: 'de' });
    add('', 'Register for the comprehensive viva voce every active semester. It carries no credits but is needed to graduate.');
    return out;
  }

  // One answer to "is this plan finished?" for the degree, then each minor or honours
  function verdict(list, { need, S }) {
    const say = (n, one, many) => n + ' ' + (n === 1 ? one : many);
    const R = real(plan.courses), left = need - S.done - S.now - S.plan, stops = list.filter(x => x.stop);
    const absent = baskets.reduce((n, b) => n + missing(b).length, 0), fix = stops.length - (absent ? 1 : 0);
    let yes = false, head, text;
    if (!R.length) { head = 'Plan not started'; text = 'This will say when your plan covers everything you need to graduate.'; }
    else if (left > 0 || stops.length) {
      head = 'Plan not complete yet';
      text = [left > 0 && say(left, 'credit', 'credits') + ' still to choose', absent && say(absent, 'compulsory course', 'compulsory courses') + ' missing', fix > 0 && say(fix, 'problem', 'problems') + ' to fix'].filter(Boolean).join(', ') + '.';
    } else if (S.done >= need) { yes = true; head = 'All course requirements done'; text = `All ${need} credits are finished and every basket is full.`; }
    else { yes = true; head = 'Plan complete'; text = `Every basket is full. Pass the ${say(need - S.done, 'credit', 'credits')} left and you meet the ${need}-credit requirement.`; }
    if (yes && R.some(needsApproval)) text += ' Some online courses still need approval.';
    const goals = plan.goals.map(g => {
      const q = goalState(g), n = Math.max(0, 20 - q.cr);
      const status = q.done ? (q.cnt.every(c => c.ph || c.term < plan.cur) ? 'done' : 'complete in plan') : n ? say(n, 'credit', 'credits') + ' to go' : 'course rules not met yet';
      return { id: g, done: q.done, text: `${goalName(g)}: ${status}` };
    });
    return { yes, head, text, goals };
  }

  function asText() {
    const o = [`${plan.name || 'Graduation plan'}: BTech ${programme.name}, admitted AY ${plan.year}-${(plan.year % 100) + 1}`];
    for (const t of plan.terms) {
      const cs = plan.courses.filter(c => c.term === t);
      if (!cs.length) continue;
      o.push('', `${termName(t)} (${total(cs)} credits)`, ...cs.map(c => `- ${c.ph ? 'To choose: ' : c.code ? showCode(c.code) + ' ' : ''}${c.title}, ${c.cr} cr, ${basket(c.b)?.name}${c.kind === 'online' ? `, online (${PLATFORMS[platOf(c)]})` : ''}${c.goal ? ', ' + goalName(c.goal) : ''}`));
    }
    o.push('', 'Baskets', ...baskets.filter(b => b.id !== 'x').map(b => `- ${b.name}: ${total(real(inBasket(b.id)))} of ${b.target}`));
    for (const g of plan.goals) o.push('', goalName(g), ...goalState(g).rules.map(r => `- [${r[0] ? 'x' : ' '}] ${r[1]}`));
    return o.join('\n');
  }

  return { plan, programme, baskets, basket, inBasket, missing, fits, split, suggest, basketFor, onlineRule, sharedOE, qualifies, goalState, totals, checks, verdict, asText };
}
