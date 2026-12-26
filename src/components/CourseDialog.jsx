import { useState } from 'react';
import { CAT, creditOf } from '../data/catalogue.js';
import { MINORS } from '../data/minors.js';
import { goalName } from '../lib/engine.js';
import { KINDS, PLATFORMS, cleanCode, isTBD, norm, platOf, real, showCode, termName } from '../lib/format.js';
import { Modal, Options } from './ui.jsx';

const ASSUMED = "The advisories don't state this course's credits. 4 is an assumption.";
const codeText = code => (code && !isTBD(code) ? showCode(code) : code);

// The form keeps what was typed; this is the course it describes
const toCourse = f => ({
  code: cleanCode(f.code), title: f.title.trim(), cr: Math.max(0, +f.cr || 0), b: f.b, term: +f.term,
  kind: f.kind, plat: f.kind === 'online' ? f.plat : '', goal: f.goal, okd: f.okd ? 1 : 0,
});

export default function CourseDialog({ course, isNew, fixed, pick: startWith, engine, onClose, onSave, onDelete }) {
  const { plan } = engine;
  // auto: keep suggesting the best basket until the student picks one
  const applyAuto = f => (f.auto ? { ...f, b: engine.basketFor(toCourse(f), course) } : f);
  // Choosing a different course starts suggesting again, unless the dialog was opened for one basket
  const recode = (f, code) => (!fixed && cleanCode(code) !== cleanCode(f.code) ? { ...f, auto: true } : f);
  const known = (f, code) => ({
    ...f, title: CAT[code].title,
    cr: f.kind === 'online' ? f.cr : creditOf(code, plan.year),
    kind: code === 'IN498' ? 'ext' : f.kind,
    note: CAT[code].known || f.kind === 'online' ? '' : ASSUMED,
  });
  const picked = (f, code) => applyAuto({ ...known(recode(f, codeText(code)), code), code: codeText(code), q: '', browse: false });

  const [f, setF] = useState(() => {
    const first = {
      code: codeText(course.code), title: course.ph ? '' : course.title, cr: course.cr, b: course.b, term: course.term,
      kind: course.kind, plat: platOf(course), goal: course.goal, okd: !!course.okd,
      q: '', browse: true, note: '', auto: isNew && !fixed,
    };
    return startWith ? picked(first, startWith) : first;
  });
  const set = (key, extra) => e => { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setF(f => ({ ...f, [key]: v, ...extra })); };
  const setAuto = key => e => { const v = e.target.value; setF(f => applyAuto({ ...f, [key]: v })); };

  const typeCode = e => {
    const text = e.target.value, code = cleanCode(text);
    setF(f => {
      // wait for a whole code before moving the course to another basket
      const whole = Object.hasOwn(CAT, code) || /^[A-Z]+\d{3}$/.test(code);
      let next = { ...(whole ? recode(f, code) : f), code: text, note: '' };
      if (Object.hasOwn(CAT, code) && !isTBD(code)) next = known(next, code);
      if (/[1-4]99$/.test(code)) next.kind = 'project';
      return applyAuto(next);
    });
  };
  const submit = e => {
    e.preventDefault();
    const c = toCourse(f);
    if (!c.code && !c.title) {
      setF(f => ({ ...f, note: 'Enter a code or a title first.' }));
      e.currentTarget.querySelector('#fcode').focus();
      return;
    }
    onSave(course.id, c);
  };

  const title = isNew ? (f.kind === 'online' ? 'Add an online course' : 'Add a course') : course.ph ? 'Fill this slot' : 'Edit course';
  const searchFirst = isNew || course.ph;
  return (
    <Modal label="Course" onClose={onClose}>
      <form id="cf" onSubmit={submit}>
        <h2>{title}</h2>
        <label>Search by code or title<input id="q" autoComplete="off" placeholder="ES 242 or data structures" value={f.q} onChange={set('q', { browse: true })} data-autofocus={searchFirst || undefined} /></label>
        <Suggestions f={f} engine={engine} onPick={code => setF(f => picked(f, code))} />
        <div className="two">
          <label>Code<input id="fcode" placeholder="Optional for online courses" value={f.code} onChange={typeCode} /></label>
          <label>Credits<input id="fcr" type="number" min="0" max="16" step="0.5" required value={f.cr} onChange={set('cr')} /></label>
          <label className="f">Title<input id="ftitle" value={f.title} onChange={set('title')} /></label>
          <label className="f">Basket<select id="fb" value={f.b} onChange={set('b', { auto: false, browse: true })}><Options items={engine.baskets.map(b => [b.id, b.name])} /></select></label>
          <label>Semester<select id="fterm" value={f.term} onChange={set('term')}><Options items={plan.terms.map(t => [t, termName(t)])} /></select></label>
          <label>Type<select id="fkind" value={f.kind} onChange={setAuto('kind')}><Options items={Object.entries(KINDS)} /></select></label>
          {f.kind === 'online' && <label className="f" id="platl">Platform<select id="fplat" value={f.plat} onChange={setAuto('plat')}><Options items={Object.entries(PLATFORMS)} /></select></label>}
          <label className="f">Counts toward<select id="fgoal" value={f.goal} onChange={set('goal', { browse: true })}><Options items={[['', 'Base BTech only'], ...plan.goals.map(g => [g, goalName(g)])]} /></select></label>
        </div>
        <label className="cb"><input type="checkbox" id="fok" checked={f.okd} onChange={set('okd')} />Approved by the department, even if it is not on the advisory's list</label>
        {f.kind === 'online' && <p id="onr" role="status">{engine.onlineRule(toCourse(f))[1]} Enter the credits the institute approved, not the platform's own figure.</p>}
        <small id="crn" role="status">{f.note}</small>
        <div className="row sp">
          <div className="row"><button className="go" id="fsave" data-autofocus={!searchFirst || undefined}>{isNew ? 'Add course' : 'Save'}</button><button type="button" onClick={onClose}>Cancel</button></div>
          {!isNew && <button type="button" className="link" id="fdel" onClick={() => onDelete(course.id)}>Delete</button>}
        </div>
      </form>
    </Modal>
  );
}

// Search results, or the courses that suit the chosen minor or basket
function Suggestions({ f, engine, onPick }) {
  const q = norm(f.q), have = new Set(real(engine.plan.courses).map(c => c.code));
  let codes = [];
  if (q) {
    codes = Object.keys(CAT).filter(k => norm(k).includes(q) || norm(CAT[k].title).includes(q))
      .sort((a, b) => norm(b).startsWith(q) - norm(a).startsWith(q));
  } else if (f.browse) {
    const M = MINORS[f.goal], b = engine.basket(f.b);
    codes = M?.list ? [...(M.req || []), ...M.list]
      : f.auto ? []
      : b.list.length ? b.list
      : Object.keys(CAT).filter(k => b.pre.some(p => k.startsWith(p)));
    codes = [...new Set(codes)].filter(k => !have.has(k));
  }
  return (
    <div className="chips" id="sug">
      {codes.slice(0, 40).map(k => (
        <button key={k} type="button" data-pick={k} onClick={() => onPick(k)}>{!isTBD(k) && showCode(k) + ' '}{CAT[k].title}{have.has(k) && ' (in plan)'}</button>
      ))}
      {q && !codes.length && <small>Not in the advisories. Type the details below.</small>}
    </div>
  );
}
