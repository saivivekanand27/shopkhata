export default function AmountInput({ value, onChange, label = 'Amount', required = true }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-ink">{label} (₹)</span>
      <input
        type="number"
        inputMode="decimal"
        min="0"
        step="0.01"
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input text-lg tabular-nums"
        placeholder="0.00"
      />
    </label>
  );
}
