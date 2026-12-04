// Cart, details, WhatsApp: where the visitor is in the order.
export default function Steps({ at }) {
  return (
    <ol className="steps-bar" aria-label="Order steps">
      {['Cart', 'Details', 'WhatsApp'].map((s, i) => (
        <li key={s} className={i < at ? 'is-done' : i === at ? 'is-now' : ''} aria-current={i === at ? 'step' : undefined}>
          <span>{i + 1}</span>{s}
        </li>
      ))}
    </ol>
  );
}
