import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customersApi } from '../api/customers';
import AmountInput from '../components/AmountInput';
import ErrorMessage from '../components/ErrorMessage';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import { formatRupees, rupeesToPaise } from '../utils/currency';
import { formatKolkataDate } from '../utils/dates';

export default function KhataPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [openingCredit, setOpeningCredit] = useState('');
  const [openingDate, setOpeningDate] = useState(formatKolkataDate());
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCustomers(await customersApi.list());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function createCustomer(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (!name.trim()) return setError('Enter the customer name.');
    const paise = rupeesToPaise(openingCredit || '0');
    if (paise === null || paise < 0) return setError('Opening credit must be a valid amount.');
    setPending(true);
    try {
      await customersApi.create({
        name: name.trim(),
        phone: phone.trim(),
        openingCredit: paise,
        openingCreditDate: openingDate
      });
      setSuccess('Customer added.');
      setName('');
      setPhone('');
      setOpeningCredit('');
      setShowForm(false);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  const total = customers.reduce((sum, customer) => sum + customer.outstanding, 0);

  return (
    <div>
      <PageHeader title="Khata" subtitle="Customer credit and payment history." />
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-secondary">Total outstanding</p>
          <p className="text-3xl font-bold tabular-nums text-ink">{formatRupees(total)}</p>
        </div>
        <button type="button" onClick={() => setShowForm(!showForm)} className="button-primary">Add customer</button>
      </div>
      {showForm && (
        <form onSubmit={createCustomer} className="card mb-5 space-y-4">
          <h2 className="text-lg font-bold text-ink">New customer</h2>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Customer name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} className="input" required />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Phone (optional)</span>
            <input value={phone} onChange={(event) => setPhone(event.target.value)} className="input" />
          </label>
          <AmountInput value={openingCredit} onChange={setOpeningCredit} label="Opening credit" required={false} />
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Opening credit date</span>
            <input type="date" value={openingDate} onChange={(event) => setOpeningDate(event.target.value)} className="input" required />
          </label>
          <button type="submit" disabled={pending} className="button-primary">{pending ? 'Adding...' : 'Add customer'}</button>
        </form>
      )}
      <ErrorMessage error={error} onRetry={load} />
      {success && <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 font-semibold text-green-800">{success}</p>}
      {loading ? <LoadingState /> : (
        <div className="space-y-3">
          {customers.length === 0 && <p className="card text-center text-secondary">No customers yet.</p>}
          {customers.map((customer) => (
            <article key={customer._id} className="card flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-ink">{customer.name}</h2>
                <p className="text-sm text-secondary">{customer.phone || 'No phone'}</p>
                <p className="mt-2 font-bold tabular-nums text-terracotta">{formatRupees(customer.outstanding)}</p>
              </div>
              <div className="flex flex-col gap-2 text-right">
                <Link to={`/app/khata/${customer._id}`} className="text-sm font-semibold text-terracotta">View history</Link>
                <Link to="/app/payments/new" className="text-sm font-semibold text-secondary">Receive payment</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
