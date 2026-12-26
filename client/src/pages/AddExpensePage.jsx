import { useState } from 'react';
import { Link } from 'react-router-dom';
import { transactionsApi } from '../api/transactions';
import AmountInput from '../components/AmountInput';
import ErrorMessage from '../components/ErrorMessage';
import PageHeader from '../components/PageHeader';
import PaymentMethodSelector from '../components/PaymentMethodSelector';
import { rupeesToPaise } from '../utils/currency';
import { formatKolkataDate } from '../utils/dates';

export default function AddExpensePage() {
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [businessDate, setBusinessDate] = useState(formatKolkataDate());
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    const paise = rupeesToPaise(amount);
    if (!paise || paise <= 0) return setError('Enter a valid amount greater than zero.');
    if (!purpose.trim()) return setError('Enter the expense purpose.');
    setPending(true);
    try {
      await transactionsApi.create({
        type: 'EXPENSE',
        amount: paise,
        paymentMethod,
        note: purpose.trim(),
        businessDate
      });
      setSuccess('Expense saved.');
      setAmount('');
      setPurpose('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Add expense" subtitle="Record money spent for the shop." back="/app" />
      <form onSubmit={submit} className="card space-y-5">
        <AmountInput value={amount} onChange={setAmount} />
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-ink">Purpose</span>
          <input value={purpose} onChange={(event) => setPurpose(event.target.value)} className="input" required />
        </label>
        <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} options={['CASH', 'UPI']} />
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-ink">Business date</span>
          <input type="date" value={businessDate} onChange={(event) => setBusinessDate(event.target.value)} className="input" required />
        </label>
        <ErrorMessage error={error} />
        {success && <p role="status" className="rounded-xl bg-green-50 p-3 font-semibold text-green-800">{success}</p>}
        <button type="submit" disabled={pending} className="button-primary w-full">{pending ? 'Saving...' : 'Save expense'}</button>
        <Link to="/app" className="block text-center font-semibold text-secondary">Return to dashboard</Link>
      </form>
    </div>
  );
}
