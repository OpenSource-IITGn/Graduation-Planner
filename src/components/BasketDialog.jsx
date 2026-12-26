import { CAT } from '../data/catalogue.js';
import * as actions from '../lib/actions.js';
import { inList } from '../lib/engine.js';
import { courseLabel, isTBD, real, showCode, termName, total } from '../lib/format.js';
import { CommitInput, Modal } from './ui.jsx';

export default function BasketDialog({ id, engine, change, onClose, onCourse, onTake }) {
  const b = engine.basket(id), courses = engine.inBasket(id), miss = engine.missing(b), have = real(engine.plan.courses);
  const eligible = [...new Set(b.list)].filter(k => !b.req.includes(k) && !have.some(c => inList(c, [k])));
  const chips = codes => (
    <div className="chips">
      {codes.map(k => <button key={k} data-take={k} onClick={() => onTake(k)}>{!isTBD(k) && showCode(k) + ' '}{CAT[k].title}</button>)}
    </div>
  );
  const remove = () => { onClose(); change(p => actions.dropBasket(p, id)); };

  return (
    <Modal label="Basket" onClose={onClose}>
      <div className="in">
        <h2>{b.name}</h2>
        {id === 'x' ? <p>Courses beyond the base BTech. Use this for the credits that make up a minor or honours.</p> : <>
          <label>Credits required<CommitInput id="btar" type="number" min="0" max="200" value={b.target} onCommit={v => change(p => actions.setTarget(p, id, Math.min(200, Math.max(0, +v || 0))))} /></label>
          {b.target !== b.base && !b.custom && <small>The advisory says {b.base}.</small>}
        </>}
        {courses.length > 0 && <>
          <h3>In your plan, {total(real(courses))} credits</h3>
          <div className="chips">{courses.map(c => <button key={c.id} className={'g-' + b.g} onClick={() => onCourse(c.id)}>{c.ph ? 'Slot to choose' : courseLabel(c)}, {termName(c.term).toLowerCase()}</button>)}</div>
        </>}
        {miss.length > 0 && <><h3>Compulsory, not in your plan</h3>{chips(miss)}</>}
        {eligible.length > 0 ? <>
          <h3>Courses that qualify</h3>
          {b.pre.length > 0 && <small>Also other {b.pre.join(', ')} courses.</small>}
          {chips(eligible)}
        </> : b.any && id !== 'x' ? <p>Any course you are eligible for can go here.</p>
          : b.pre.length > 0 && <p>Any {b.pre.join(' or ')} course qualifies.</p>}
        <div className="row sp">
          <div className="row"><button className="go" onClick={() => onTake('')}>Add a course here</button><button onClick={onClose}>Close</button></div>
          {b.custom && <button className="link" id="bdel" onClick={remove}>Delete basket</button>}
        </div>
      </div>
    </Modal>
  );
}
