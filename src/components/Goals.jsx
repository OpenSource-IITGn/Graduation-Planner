import { MINORS } from '../data/minors.js';
import * as actions from '../lib/actions.js';
import { goalName, inList } from '../lib/engine.js';
import { courseLabel, real, total } from '../lib/format.js';
import { Bar, Options } from './ui.jsx';

export default function Goals({ engine, change, onOpen, onAdd }) {
  const { plan } = engine;
  const pool = real(plan.courses).filter(c => ['oe', 'x'].includes(c.b));
  const choices = [['hon', 'Honours'], ...Object.entries(MINORS).filter(([, m]) => m.not !== plan.prog).map(([k, m]) => {
    const n = m.list ? total(pool.filter(c => inList(c, m.list))) : 0;
    return [k, m.name + (n ? ` (${n} credits in your plan qualify)` : '')];
  })].filter(([k]) => !plan.goals.includes(k));

  return (
    <section>
      <div className="row sp">
        <h2>Minors and honours</h2>
        <select id="addgoal" aria-label="Add a minor or honours" value="" onChange={e => { const g = e.target.value; if (g) change(p => actions.addGoal(p, g)); }}>
          <Options items={[['', 'Add a minor or honours…'], ...choices]} />
        </select>
      </div>
      <div id="goals" style={{ marginTop: 14 }}>
        {plan.goals.map(g => <Goal key={g} g={g} engine={engine} change={change} onOpen={onOpen} onAdd={onAdd} />)}
        {!plan.goals.length && <p>Add a minor to track its 20 credits here. Up to two of your open electives can count toward it, so the rest, usually 12 credits, comes on top of your base degree. With several minors or honours, that limit of two is shared between them, and each course counts toward only one.</p>}
      </div>
    </section>
  );
}

function Goal({ g, engine, change, onOpen, onAdd }) {
  const s = engine.goalState(g), M = s.M, left = 20 - s.cr - s.slots;
  const note = g === 'hon' ? 'Courses must be ones your department specifies for honours. The advisory gives no list.'
    : !M.list ? 'Advisory 63 lists no courses for this minor. Ask the discipline which ones count.'
    : M.min && M.min[0] < 20 ? 'Confirm any courses from outside the list with the department.' : '';
  return (
    <div className="goal">
      <div className="row sp"><h3>{goalName(g)}{s.done && ' (requirements met in plan)'}</h3><button className="link" onClick={() => change(p => actions.dropGoal(p, g))}>Remove</button></div>
      <Bar parts={engine.split(s.cnt, 20)} of={20} />
      <ul>{s.rules.map(([ok, text]) => <li key={text} className={ok ? 'ok' : undefined}><span>{text}</span></li>)}</ul>
      {s.cnt.length > 0 && (
        <div className="chips">
          {s.cnt.map(c => (
            <button key={c.id} className={'g-' + (engine.basket(c.b) || engine.basket('x')).g} onClick={() => onOpen(c.id)}>
              {c.ph ? 'Choose a course' : courseLabel(c)}{c.b === 'oe' && ' (open elective)'}
            </button>
          ))}
        </div>
      )}
      <div className="row">
        {left > 0 && <button onClick={() => change(p => actions.fillGoal(p, g))}>Reserve slots for the other {left} credits</button>}
        <button onClick={() => onAdd(g)}>Add a course for this</button>
      </div>
      {note && <small>{note}</small>}
    </div>
  );
}
