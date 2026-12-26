import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { closingApi } from '../api/closing';
import { customersApi } from '../api/customers';
import { transactionsApi } from '../api/transactions';
import AmountInput from '../components/AmountInput';
import CustomerSelector from '../components/CustomerSelector';
import ErrorMessage from '../components/ErrorMessage';
import PageHeader from '../components/PageHeader';
import PaymentMethodSelector from '../components/PaymentMethodSelector';
import { paiseToRupees, rupeesToPaise } from '../utils/currency';

export default function EditTransactionPage() {
  const { id } = useParams();
  const location = useLocation();
  const original = location.state?.transaction;
  const [customers, setCustomers] = useState([]);
  const [type, setType] = useState(original?.type || '');
  const [amount, setAmount] = useState(original ? paiseToRupees(original.amount) : '');
  const [paymentMethod, setPaymentMethod] = useState(original?.paymentMethod || 'CASH');
  const [customerId, setCustomerId] = useState(original?.customerId || '');
  const [note, setNote] = useState(original?.note || '');
  const [businessDate, setBusinessDate] = useState(original?.businessDate || '');
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [closingWarning, setClosingWarning] = useState(false);

  useEffect(() => {
    customersApi.list().then(setCustomers).catch((requestError) => setError(requestError.message));
  }, []);

  async function save(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    const paise = rupeesToPaise(amount);
    if (!paise || paise <= 0) return setError('Enter a valid amount greater than zero.');
    if ((type === 'SALE' && paymentMethod === 'CREDIT') || type === 'REPAYMENT') {
      if (!customerId) return setError('Select a customer.');
    }
    setPending(true);
    try {
      await transactionsApi.update(id, {
        type,
        amount: paise,
        paymentMethod,
        customerId: customerId || null,
        note,
        businessDate
      });
      setSuccess('Transaction updated.');
      setConfirm(false);
      try {
        const closing = await closingApi.get(businessDate);
        setClosingWarning(closing.changedAfterClosing);
      } catch (closingError) {
        if (closingError.status !== 404) throw closingError;
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  if (!original) {
    return (
      <div>
        <PageHeader title="Edit transaction" back="/app/history" />
        <ErrorMessage error="Open this transaction from History so its existing values can be loaded." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Edit transaction" subtitle="Review changes before saving." back="/app/history" />
      <form onSubmit={save} className="card space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Transaction type</span>
          <select value={type} onChange={(event) => setType(event.target.value)} className="input">
            <option value="SALE">Sale</option>
            <option value="REPAYMENT">Repayment</option>
            <option value="EXPENSE">Expense</option>
          </select>
        </label>
        <AmountInput value={amount} onChange={setAmount} />
        <PaymentMethodSelector
          value={paymentMethod}
          onChange={setPaymentMethod}
          options={type === 'SALE' ? ['CASH', 'UPI', 'CREDIT'] : ['CASH', 'UPI']}
        />
        {((type === 'SALE' && paymentMethod === 'CREDIT') || type === 'REPAYMENT') && (
          <CustomerSelector customers={customers} value={customerId} onChange={setCustomerId} />
        )}
        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Note / purpose</span>
          <input value={note} onChange={(event) => setNote(event.target.value)} className="input" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Business date</span>
          <input type="date" value={businessDate} onChange={(event) => setBusinessDate(event.target.value)} className="input" required />
        </label>
        <ErrorMessage error={error} />
        {success && <p role="status" className="rounded-xl bg-green-50 p-3 font-semibold text-green-800">{success}</p>}
        {closingWarning && (
          <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 font-semibold text-amber-900">
            This edit changed a closing. Review the daily closing.
          </p>
        )}
        {!confirm ? (
          <button type="button" onClick={() => setConfirm(true)} className="button-primary w-full">Review changes</button>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-secondary">Confirm that this update should replace the existing transaction.</p>
            <button type="submit" disabled={pending} className="button-primary w-full">{pending ? 'Saving...' : 'Confirm and save'}</button>
            <button type="button" onClick={() => setConfirm(false)} className="button-secondary w-full">Go back</button>
          </div>
        )}
        <Link to="/app/history" className="block text-center font-semibold text-secondary">Return to history</Link>
      </form>
    </div>
  );
}
