export default function Qty({ value, onChange, name = '', min = 1, size = 'm' }) {
  return (
    <div className={`qty qty--${size}`}>
      <button type="button" aria-label={`One less ${name}`.trim()} onClick={() => onChange(value - 1)} disabled={value <= min && min > 0}>−</button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label={`One more ${name}`.trim()} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
