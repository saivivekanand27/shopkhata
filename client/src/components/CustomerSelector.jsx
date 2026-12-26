export default function CustomerSelector({ customers, value, onChange, label = 'Customer' }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-ink">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="input">
        <option value="">Select customer</option>
        {customers.map((customer) => (
          <option key={customer._id} value={customer._id}>
            {customer.name}{customer.phone ? ` · ${customer.phone}` : ''}
          </option>
        ))}
      </select>
    </label>
  );
}
