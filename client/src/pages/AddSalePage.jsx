import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customersApi } from '../api/customers';
import { transactionsApi } from '../api/transactions';
import AmountInput from '../components/AmountInput';
import CustomerSelector from '../components/CustomerSelector';
import ErrorMessage from '../components/ErrorMessage';
import PageHeader from '../components/PageHeader';
import PaymentMethodSelector from '../components/PaymentMethodSelector';
import { rupeesToPaise } from '../utils/currency';
import { formatKolkataDate } from '../utils/dates';

export default function AddSalePage() {
  const [customers, setCustomers] = useState([]);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [customerId, setCustomerId] = useState('');
  const [note, setNote] = useState('');
  const [businessDate, setBusinessDate] = useState(formatKolkataDate());
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    customersApi.list().then(setCustomers).catch((requestError) => setError(requestError.message));
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    const paise = rupeesToPaise(amount);
    if (!paise || paise <= 0) {
      setError('Enter a valid amount greater than zero.');
      return;
    }
    if (paymentMethod === 'CREDIT' && !customerId) {
      setError('Select a customer for a credit sale.');
      return;
    }
    setPending(true);
    try {
      await transactionsApi.create({
        type: 'SALE',
        amount: paise,
        paymentMethod,
        customerId: paymentMethod === 'CREDIT' ? customerId : undefined,
        note,
        businessDate
      });
      setSuccess('Sale saved.');
      setAmount('');
      setNote('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Add sale" subtitle="Record today's sale." back="/app" />
      <form onSubmit={submit} className="card space-y-5">
        <AmountInput value={amount} onChange={setAmount} />
        <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} options={['CASH', 'UPI', 'CREDIT']} />
        {paymentMethod === 'CREDIT' && (
          <>
            <CustomerSelector customers={customers} value={customerId} onChange={setCustomerId} />
            <Link to="/app/khata" className="block text-sm font-semibold text-terracotta">Create a customer in Khata</Link>
          </>
        )}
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
        <button type="submit" disabled={pending} className="button-primary w-full">{pending ? 'Saving...' : 'Save sale'}</button>
        <Link to="/app" className="block text-center font-semibold text-secondary">Return to dashboard</Link>
      </form>
    </div>
  );
}
