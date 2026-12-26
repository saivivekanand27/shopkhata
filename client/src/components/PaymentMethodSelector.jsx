export default function PaymentMethodSelector({ value, onChange, options = ['CASH', 'UPI'] }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-ink">Payment method</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map((option) => (
          <button
            type="button"
            key={option}
            onClick={() => onChange(option)}
            className={`rounded-xl border px-3 py-3 font-semibold ${
              value === option
                ? 'border-terracotta bg-terracotta text-white'
                : 'border-sand/70 bg-white text-ink'
            }`}
          >
            {option === 'CASH' ? 'Cash' : option === 'UPI' ? 'UPI' : 'Credit'}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
