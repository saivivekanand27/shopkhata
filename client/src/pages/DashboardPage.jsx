import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customersApi } from '../api/customers';
import { summaryApi } from '../api/summary';
import { transactionsApi } from '../api/transactions';
import ErrorMessage from '../components/ErrorMessage';
import LoadingState from '../components/LoadingState';
import TransactionList from '../components/TransactionList';
import { formatRupees } from '../utils/currency';
import { formatKolkataDate } from '../utils/dates';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const date = formatKolkataDate();
      const [summaryData, transactionData, customerData] = await Promise.all([
        summaryApi.get(date),
        transactionsApi.list(date),
        customersApi.list()
      ]);
      setSummary(summaryData);
      setTransactions(transactionData);
      setCustomers(customerData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const metrics = summary
    ? [
        ['Total sales', summary.totalSales],
        ['Cash received', summary.cashReceived],
        ['UPI received', summary.upiReceived],
        ['Credit sales', summary.creditSales],
        ['Expenses', summary.totalExpenses],
        ['Expected cash', summary.expectedCash],
        ['Outstanding', summary.outstanding]
      ]
    : [];

  return (
    <div>
      <header className="mb-6 flex items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-terracotta">Today</p>
          <h1 className="text-2xl font-bold text-ink">Shop overview</h1>
        </div>
        <button type="button" onClick={load} className="button-secondary">Refresh</button>
      </header>
      {loading && <LoadingState />}
      <ErrorMessage error={error} onRetry={load} />
      {!loading && summary && (
        <>
          <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {metrics.map(([label, value]) => (
              <article key={label} className="card">
                <p className="text-sm text-secondary">{label}</p>
                <p className="mt-2 text-xl font-bold tabular-nums text-ink">{formatRupees(value)}</p>
              </article>
            ))}
          </section>
          <section className="mt-6">
            <h2 className="mb-3 text-lg font-bold text-ink">Quick actions</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              {[
                ['/app/sales/new', 'Add Sale'],
                ['/app/payments/new', 'Receive Payment'],
                ['/app/expenses/new', 'Add Expense'],
                ['/app/khata', 'View Khata'],
                ['/app/closing', 'Daily Closing']
              ].map(([to, label]) => (
                <Link key={to} to={to} className="button-secondary text-center">{label}</Link>
              ))}
            </div>
          </section>
          <section className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Recent transactions</h2>
              <Link to="/app/history" className="text-sm font-semibold text-terracotta">View history</Link>
            </div>
            <TransactionList transactions={transactions.slice(-8).reverse()} customers={customers} editable />
          </section>
        </>
      )}
    </div>
  );
}
