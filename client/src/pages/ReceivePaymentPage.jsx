import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customersApi } from '../api/customers';
import { transactionsApi } from '../api/transactions';
import AmountInput from '../components/AmountInput';
import CustomerSelector from '../components/CustomerSelector';
import ErrorMessage from '../components/ErrorMessage';
import PageHeader from '../components/PageHeader';
import PaymentMethodSelector from '../components/PaymentMethodSelector';
import { formatRupees, rupeesToPaise } from '../utils/currency';
import { formatKolkataDate } from '../utils/dates';

export default function ReceivePaymentPage() {
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [note, setNote] = useState('');
  const [businessDate, setBusinessDate] = useState(formatKolkataDate());
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pending, setPending] = useState(false);
  const customer = customers.find((item) => item._id === customerId);
  const paise = rupeesToPaise(amount);
  const after = customer && paise ? customer.outstanding - paise : customer?.outstanding;

  useEffect(() => {
    customersApi.list().then(setCustomers).catch((requestError) => setError(requestError.message));
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (!customerId) return setError('Select a customer.');
    if (!paise || paise <= 0) return setError('Enter a valid amount greater than zero.');
    if (paise > customer.outstanding) return setError('Repayment cannot be more than the outstanding balance.');
    setPending(true);
    try {
      await transactionsApi.create({
        type: 'REPAYMENT',
        amount: paise,
        paymentMethod,
        customerId,
        note,
        businessDate
      });
      setSuccess('Payment received. Customer credit has been reduced.');
      setAmount('');
      const updated = await customersApi.list();
      setCustomers(updated);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Receive payment" subtitle="This reduces customer credit; it is not a sale." back="/app" />
      <form onSubmit={submit} className="card space-y-5">
        <CustomerSelector customers={customers} value={customerId} onChange={setCustomerId} />
        {customer && (
          <div className="rounded-xl bg-ivory p-4">
            <p className="text-sm text-secondary">Current outstanding</p>
            <p className="text-xl font-bold tabular-nums">{formatRupees(customer.outstanding)}</p>
            {after !== undefined && <p className="mt-2 text-sm text-secondary">Balance after payment: <strong>{formatRupees(after)}</strong></p>}
          </div>
        )}
        <AmountInput value={amount} onChange={setAmount} label="Repayment amount" />
        <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} options={['CASH', 'UPI']} />
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-ink">Note (optional)</span>
          <input value={note} onChange={(event) => setNote(event.target.value)} className="input" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-ink">Business date</span>
          <input type="date" value={businessDate} onChange={(event) => setBusinessDate(event.target.value)} className="input" required />
        </label>
        <ErrorMessage error={error} />
        {success && <p role="status" className="rounded-xl bg-green-50 p-3 font-semibold text-green-800">{success}</p>}
        <button type="submit" disabled={pending} className="button-primary w-full">{pending ? 'Saving...' : 'Receive payment'}</button>
        <Link to="/app" className="block text-center font-semibold text-secondary">Return to dashboard</Link>
      </form>
    </div>
  );
}
