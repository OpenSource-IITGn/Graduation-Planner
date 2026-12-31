import { useRef } from 'react';
import { PROGRAMMES } from '../data/programmes.js';
import * as actions from '../lib/actions.js';
import { MAX_FILE_BYTES, planFileName, readPlanFile, writePlanFile } from '../lib/planFile.js';
import { termName, yearName } from '../lib/format.js';
import { Bar, CommitInput, Options } from './ui.jsx';

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export default function Header({ plan, engine, checks, saved, canUndo, change, replace, undo, toast, newCourse, onImport }) {
  const file = useRef(null);

  const retarget = (prog, year) => {
    change(p => actions.retarget(p, prog, Math.max(year, PROGRAMMES[prog].from)));
    if (plan.courses.length) toast('Your courses were re-sorted into the new baskets.');
  };
  const startAgain = mode => {
    if (!mode) return;
    change(p => actions.startAgain(p, mode));
    toast('Plan replaced. Undo brings the old one back.');
  };
  const save = () => {
    const name = planFileName(plan);
    download(name, writePlanFile(plan));
    toast(`Saved ${name} to your downloads.`);
  };
  const open = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > MAX_FILE_BYTES) return toast('That file is too large to be a plan file.');
    try {
      const p = readPlanFile(await f.text());
      replace(p);
      toast(`Opened ${p.name || 'your plan'}: ${p.courses.length} courses. Undo brings back what was here before.`);
    } catch (err) {
      toast(err.message || 'The file could not be opened.');
    }
  };
  const copy = () => {
    const blocked = () => toast('Copying was blocked by the browser.');
    if (!navigator.clipboard) return blocked();
    navigator.clipboard.writeText(engine.asText()).then(() => toast('Plan copied. Paste it anywhere.'), blocked);
  };

  const years = [2022, 2023, 2024, 2025, 2026].filter(y => y >= PROGRAMMES[plan.prog].from);
  return (
    <header className="wrap">
      <div className="row sp"><h1 id="ptitle">{plan.name || 'Graduation plan'}</h1><small id="saved" role="status">{saved}</small></div>
      <div className="row">
        <label>Plan name<CommitInput id="pname" maxLength={60} placeholder="My plan" autoComplete="off" value={plan.name || ''} onCommit={v => change(p => { p.name = v.trim(); })} /></label>
        <label>Programme<select id="prog" value={plan.prog} onChange={e => retarget(e.target.value, plan.year)}><Options items={Object.entries(PROGRAMMES).map(([k, p]) => [k, p.name])} /></select></label>
        <label>Admitted in<select id="year" value={plan.year} onChange={e => retarget(plan.prog, +e.target.value)}><Options items={years.map(y => [y, yearName(y)])} /></select></label>
        <label>Current semester<select id="cur" value={plan.cur} onChange={e => { const v = +e.target.value; change(p => { p.cur = v; }); }}><Options items={[...plan.terms.filter(t => t % 1 === 0).map(t => [t, termName(t)]), [99, 'All finished']]} /></select></label>
        <button className="go" id="add" onClick={() => newCourse()}>Add a course</button>
        <button id="import" onClick={onImport}>Paste from IMS</button>
        <button id="online" onClick={() => newCourse({ kind: 'online', plat: 'nptel', cr: '' })}>Add online course</button>
        <button id="undo" disabled={!canUndo} onClick={undo}>Undo</button>
        <label>Start again from<select id="reset" value="" onChange={e => startAgain(e.target.value)}><Options items={[['', 'Choose…'], ['path', 'Sample path'], ['core', 'Compulsory courses only'], ['none', 'Empty plan']]} /></select></label>
        <button id="savef" onClick={save}>Save plan file</button>
        <button id="openf" onClick={() => file.current.click()}>Open plan file</button>
        <input ref={file} type="file" id="pfile" aria-label="Plan file" accept=".json,application/json" hidden onChange={open} />
        <button id="copy" onClick={copy}>Copy as text</button>
      </div>
      <p className="sm" id="hint" style={{ marginTop: 12 }}>
        {!plan.courses.length && 'Your plan is empty. Set your programme, admission year and current semester, then add your Semester 1 courses, or choose Paste from IMS to bring in every course you have done. If you saved a plan before, choose Open plan file.'}
      </p>
      <Tally totals={engine.totals()} />
      <Verdict {...engine.verdict(checks, engine.totals())} />
    </header>
  );
}

const N = ({ children }) => <b style={{ fontSize: 'inherit' }}>{children}</b>;
function Tally({ totals: { need, S, doneAll, extraDone, surplus, extra, chosen, online } }) {
  return (
    <div id="tally">
      <div className="big"><b>{need - S.done}</b><span>of {need} BTech credits<br />left to earn</span></div>
      <Bar parts={S} of={need || 1} />
      <div id="key">
        {(surplus > 0 || extra > 0) && (
          <span className="all"><N>{doneAll} credits completed in all:</N> {S.done} toward your BTech{extraDone > 0 && `, ${extraDone} additional`}{surplus > 0 && `, ${surplus} surplus in full baskets`}</span>
        )}
        <span><N>{S.done}</N> done</span>
        <span><N>{S.now}</N> this semester</span>
        <span><N>{S.plan}</N> planned</span>
        <span><N>{need - chosen}</N> still to choose</span>
        {extra - extraDone > 0 && <span><N>{extra - extraDone}</N> additional planned, for minors or honours</span>}
        {online > 0 && <span><N>{online}</N> from online courses</span>}
      </div>
    </div>
  );
}

function Verdict({ yes, head, text, goals }) {
  return (
    <div id="verdict" role="status">
      <div className={yes ? 'v yes' : 'v'}><b>{head}</b><span>{text}</span></div>
      {goals.length > 0 && <div className="gs">{goals.map(g => <span key={g.id} className={g.done ? 'yes' : undefined}>{g.text}</span>)}</div>}
    </div>
  );
}
