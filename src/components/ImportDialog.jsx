import { useMemo, useState } from 'react';
import { PROGRAMMES } from '../data/programmes.js';
import { showCode, termName, yearName } from '../lib/format.js';
import { admissionYear, currentAfter, parsePortal, reviewPortal } from '../lib/portal.js';
import { Modal, Options } from './ui.jsx';

export default function ImportDialog({ plan, onClose, onImport }) {
  const [text, setText] = useState('');
  const [picked, setPicked] = useState(null); // admission year chosen here, if any
  const [ticks, setTicks] = useState({}); // row order -> ticked, where the student changed it
  const { rows, unread } = useMemo(() => parsePortal(text), [text]);

  const from = PROGRAMMES[plan.prog].from;
  const year = picked ?? Math.min(2026, Math.max(from, admissionYear(rows, plan.year)));
  const reviewed = useMemo(() => reviewPortal(plan, rows, year), [plan, rows, year]);
  const chosen = reviewed.filter(r => r.can && (ticks[r.order] ?? r.on));
  const terms = [...new Set(reviewed.map(r => r.term))];
  const cur = currentAfter(plan, reviewed, year);
  const years = [2022, 2023, 2024, 2025, 2026].filter(y => y >= from);

  const submit = e => { e.preventDefault(); if (chosen.length) onImport(chosen, year, cur); };
  return (
    <Modal label="Paste courses from the IMS" onClose={onClose}>
      <form id="imp" onSubmit={submit}>
        <h2>Paste courses from the IMS</h2>
        <p className="sm">On the IMS Student Grade Details page, select the rows of the table, copy them and paste them here.</p>
        <label>Copied rows<textarea id="imptext" rows={rows.length ? 3 : 7} spellCheck="false" autoComplete="off" data-autofocus placeholder={'2026-2027 Semester I   CS 329   Foundations of AI: Multiagent Systems   4   A\n2026-2027 Semester I   HS 151   Economics   4   A'} value={text} onChange={e => { setText(e.target.value); setTicks({}); }} /></label>
        {text.trim() && !rows.length && <p className="note" role="status">No courses found. Copy whole rows, including the Academic Period column.</p>}
        {rows.length > 0 && (
          <>
            <label>Admitted in<select id="impyear" value={year} onChange={e => { setPicked(+e.target.value); setTicks({}); }}><Options items={years.map(y => [y, yearName(y)])} /></select></label>
            {(year !== plan.year || cur !== plan.cur) && (
              <p className="note" role="status">
                {year !== plan.year && `Your plan's admission year will change from ${yearName(plan.year)} to ${yearName(year)}. `}
                {cur !== plan.cur && `The current semester will be set to ${cur === 99 ? 'All finished' : termName(cur)}.`}
              </p>
            )}
            <div id="improws">
              {terms.map(t => (
                <fieldset key={t}>
                  <legend>{t < 1 ? 'Before admission' : termName(t)}</legend>
                  {reviewed.filter(r => r.term === t).map(r => (
                    <label key={r.order} className="cb">
                      <input type="checkbox" disabled={!r.can} checked={r.can && (ticks[r.order] ?? r.on)} onChange={e => { const on = e.target.checked; setTicks(s => ({ ...s, [r.order]: on })); }} />
                      <span><b>{showCode(r.code)}</b> {r.title}{r.note && <small>{r.note}</small>}</span>
                      <small>{r.cr} cr</small>
                    </label>
                  ))}
                </fieldset>
              ))}
            </div>
          </>
        )}
        {unread.length > 0 && <p className="note" role="status">Could not read {unread.length === 1 ? 'this row' : `these ${unread.length} rows`}, so add by hand if needed: {unread.join('; ')}</p>}
        <div className="row">
          <button className="go" id="impgo" disabled={!chosen.length}>{chosen.length ? `Import ${chosen.length} course${chosen.length > 1 ? 's' : ''}` : 'Import courses'}</button>
          <button type="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Modal>
  );
}
