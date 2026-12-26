import { useEffect, useLayoutEffect, useRef } from 'react';

export function Options({ items }) {
  return items.map(([value, label]) => <option key={value} value={value}>{label}</option>);
}

const pct = (n, d) => Math.max(0, (n / d) * 100) + '%';
// Solid = done, paler = this semester or planned, hatched = slots still to choose
export function Bar({ parts, of }) {
  return (
    <div className="bar">
      <i style={{ width: pct(parts.done, of) }} />
      <i className="p" style={{ width: pct(parts.now + parts.plan, of) }} />
      <i className="w" style={{ width: pct(parts.slot, of) }} />
    </div>
  );
}

// A native modal dialog. Closing it on unmount puts focus back where it was.
export function Modal({ label, onClose, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    el.showModal();
    el.querySelector('[data-autofocus]')?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={label} onClose={() => { if (ref.current && !ref.current.open) onClose(); }}>
      {children}
    </dialog>
  );
}

// An input that reports its value once editing is finished (blur or Enter), not on every key.
// React's onChange fires per key, so this listens to the browser's own change event.
export function CommitInput({ value, onCommit, ...props }) {
  const ref = useRef(null), handler = useRef(onCommit);
  useEffect(() => { handler.current = onCommit; });
  useEffect(() => {
    const el = ref.current, fire = () => handler.current(el.value);
    el.addEventListener('change', fire);
    return () => el.removeEventListener('change', fire);
  }, []);
  useEffect(() => { ref.current.value = value; }, [value]);
  return <input ref={ref} defaultValue={value} {...props} />;
}
