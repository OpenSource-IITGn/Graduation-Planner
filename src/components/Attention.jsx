export default function Attention({ checks, onCourse, onBasket }) {
  return (
    <section>
      <h2>What needs attention</h2>
      <ul id="chk">
        {checks.map(({ kind, text, open }, i) => (
          <li key={i} className={kind || undefined}>
            <span>
              {text}
              {open && <> <button className="link" style={{ minHeight: 0 }} onClick={() => (open.basket ? onBasket(open.basket) : onCourse(open.course))}>Open</button></>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
