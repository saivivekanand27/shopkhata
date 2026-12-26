import { useEffect, useState } from 'react';
import { closingApi } from '../api/closing';
import { summaryApi } from '../api/summary';
import AmountInput from '../components/AmountInput';
import ErrorMessage from '../components/ErrorMessage';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import { formatRupees, rupeesToPaise } from '../utils/currency';
import { formatKolkataDate } from '../utils/dates';

export default function ClosingPage() {
  const [date, setDate] = useState(formatKolkataDate());
  const [summary, setSummary] = useState(null);
  const [closing, setClosing] = useState(null);
  const [openingCash, setOpeningCash] = useState('');
  const [countedCash, setCountedCash] = useState('');
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function load(selectedDate = date) {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const summaryData = await summaryApi.get(selectedDate);
      setSummary(summaryData);
      try {
        const closingData = await closingApi.get(selectedDate);
        setClosing(closingData);
        setOpeningCash((closingData.openingCash / 100).toFixed(2));
        setCountedCash((closingData.countedCash / 100).toFixed(2));
      } catch (closingError) {
        if (closingError.status === 404) {
          setClosing(null);
          setOpeningCash('');
          setCountedCash('');
        } else {
          throw closingError;
        }
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(date); }, []);

  async function save(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    const opening = rupeesToPaise(openingCash || '0');
    const counted = rupeesToPaise(countedCash || '0');
    if (opening === null || counted === null) return setError('Enter valid cash amounts.');
    setPending(true);
    try {
      const saved = await closingApi.create({ businessDate: date, openingCash: opening, countedCash: counted });
      setClosing(saved);
      setSuccess('Closing saved.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  const difference = closing?.difference;
  const status = difference === 0 ? 'Balanced' : difference > 0 ? 'Excess' : 'Shortage';

  return (
    <div>
      <PageHeader title="Daily closing" subtitle="Compare counted cash with the accounting calculation." />
      <label className="card mb-5 block">
        <span className="mb-2 block text-sm font-semibold">Business date</span>
        <div className="flex gap-2">
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="input" />
          <button type="button" onClick={() => load(date)} className="button-secondary">Load</button>
        </div>
      </label>
      {loading && <LoadingState />}
      <ErrorMessage error={error} />
      {!loading && summary && (
        <>
          <section className="card mb-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              ['Opening cash', summary.openingCash],
              ['Cash sales', summary.cashSales],
              ['UPI sales', summary.upiSales],
              ['Credit sales', summary.creditSales],
              ['Cash repayments', summary.cashRepayments],
              ['UPI repayments', summary.upiRepayments],
              ['Cash expenses', summary.cashExpenses],
              ['UPI expenses', summary.upiExpenses],
              ['Expected cash', summary.expectedCash]
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-sm text-secondary">{label}</p>
                <p className="mt-1 font-bold tabular-nums">{formatRupees(value)}</p>
              </div>
            ))}
          </section>
          {closing?.changedAfterClosing && (
            <div role="alert" className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 font-semibold text-amber-900">
              Transactions changed after this closing. Review the closing again.
            </div>
          )}
          {closing && (
            <div className={`mb-5 rounded-2xl p-4 font-semibold ${difference === 0 ? 'bg-green-50 text-green-800' : difference > 0 ? 'bg-amber-50 text-amber-900' : 'bg-red-50 text-red-800'}`}>
              {status}: {formatRupees(Math.abs(difference))}
            </div>
          )}
          <form onSubmit={save} className="card space-y-4">
            <h2 className="text-lg font-bold">{closing ? 'Review closing' : 'Create closing'}</h2>
            <AmountInput value={openingCash} onChange={setOpeningCash} label="Opening cash" />
            <AmountInput value={countedCash} onChange={setCountedCash} label="Counted cash" />
            {success && <p role="status" className="rounded-xl bg-green-50 p-3 font-semibold text-green-800">{success}</p>}
            <button type="submit" disabled={pending} className="button-primary w-full">{pending ? 'Saving...' : 'Save closing'}</button>
          </form>
        </>
      )}
    </div>
  );
}
