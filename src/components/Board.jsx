import { useState } from 'react';
import { MINORS } from '../data/minors.js';
import * as actions from '../lib/actions.js';
import { PLATFORMS, platOf, showCode, termName, total } from '../lib/format.js';
import { Options } from './ui.jsx';

export default function Board({ engine, change, onOpen, onAdd }) {
  const { plan } = engine;
  const [drag, setDrag] = useState(null); // course id being dragged
  const [over, setOver] = useState(null); // term it is held over
  const last = Math.floor(Math.max(...plan.terms));
  const addable = [
    ...[1, 2, 3, 4].map(y => [2 * y + 0.5, 'Summer after year ' + y]).filter(([t]) => !plan.terms.includes(t)),
    ...(last < 12 ? [[last + 1, 'Semester ' + (last + 1)]] : []),
  ];
  const drop = term => {
    const c = plan.courses.find(c => c.id === drag);
    if (c && c.term !== term) change(p => actions.moveCourse(p, drag, term));
    setDrag(null); setOver(null);
  };

  return (
    <section>
      <div className="row sp">
        <h2>Semesters</h2>
        <select id="addterm" aria-label="Add a term" value="" onChange={e => { const t = +e.target.value; if (t) change(p => actions.addTerm(p, t)); }}>
          <Options items={[['', 'Add a term…'], ...addable]} />
        </select>
      </div>
      <p className="sm">Select a course to edit it, or drag it to another semester.</p>
      <div id="board">
        {plan.terms.map(t => {
          const courses = plan.courses.filter(c => c.term === t), n = total(courses);
          const status = t < plan.cur ? 'Done' : t === plan.cur ? 'Now' : '';
          return (
            <div
              key={t} data-term={t}
              className={['term', status === 'Now' && 'now', drag && over === t && 'over'].filter(Boolean).join(' ')}
              onDragOver={e => { if (drag) { e.preventDefault(); if (over !== t) setOver(t); } }}
              onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(o => (o === t ? null : o)); }}
              onDrop={e => { if (drag) { e.preventDefault(); drop(t); } }}
            >
              <div><h3>{termName(t)}</h3><small className={n > (t % 1 ? 10 : 28) ? 'heavy' : undefined}>{status && status + ', '}{n} cr</small></div>
              {courses.map(c => (
                <Course
                  key={c.id} c={c} colour={(engine.basket(c.b) || engine.basket('x')).g} onOpen={onOpen}
                  onDragStart={e => { e.dataTransfer.setData('text/plain', c.id); e.dataTransfer.effectAllowed = 'move'; setDrag(c.id); }}
                  onDragEnd={() => { setDrag(null); setOver(null); }}
                />
              ))}
              <button className="plus" data-plus={t} aria-label={`Add course to ${termName(t)}`} onClick={() => onAdd(t)}>Add course</button>
              {!courses.length && (t > 8 || t % 1 !== 0) && <button className="link sm" onClick={() => change(p => actions.dropTerm(p, t))}>Remove term</button>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Course({ c, colour, onOpen, ...dragProps }) {
  const heading = c.ph ? 'Choose' : c.code ? showCode(c.code) : c.kind === 'online' ? 'Online course' : 'Course';
  return (
    <button className={`crs g-${colour}${c.ph ? ' ph' : ''}`} draggable data-course={c.id} onClick={() => onOpen(c.id)} {...dragProps}>
      <b>{heading}</b><small>{+c.cr}</small><span>{c.title}</span>
      {c.kind === 'online' && <em>Online, {PLATFORMS[platOf(c)]}</em>}
      {c.goal && <em>{c.goal === 'hon' ? 'Honours' : MINORS[c.goal]?.name + ' minor'}</em>}
    </button>
  );
}
