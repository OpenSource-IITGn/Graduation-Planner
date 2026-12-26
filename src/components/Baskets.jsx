import { real, total } from '../lib/format.js';
import { Bar } from './ui.jsx';

export default function Baskets({ engine, onOpen, onAdd }) {
  const shown = engine.baskets.filter(b => b.id !== 'x' || engine.inBasket('x').length);
  return (
    <section>
      <div className="row sp"><h2>Baskets</h2><button className="link" id="newb" onClick={onAdd}>Add basket</button></div>
      <p className="sm">Open one to see its courses and what qualifies.</p>
      <div id="bk">{shown.map(b => <Basket key={b.id} b={b} engine={engine} onOpen={onOpen} />)}</div>
    </section>
  );
}

function Basket({ b, engine, onOpen }) {
  const courses = engine.inBasket(b.id), n = total(real(courses)), extra = b.id === 'x';
  const size = extra ? total(courses) : b.target, miss = engine.missing(b).length;
  const status = extra ? 'Beyond the base BTech'
    : n > b.target ? `${n - b.target} over`
    : miss ? `${miss} compulsory missing`
    : n < b.target ? `${b.target - n} credits to choose`
    : 'Fully planned';
  return (
    <button className={'g-' + b.g} data-basket={b.id} onClick={() => onOpen(b.id)}>
      <span className="t"><span>{b.name}</span><span>{n}{!extra && ` / ${b.target}`}</span></span>
      <span style={{ display: 'grid', gap: 4 }}><Bar parts={engine.split(courses, size)} of={size || 1} /><small>{status}</small></span>
    </button>
  );
}
