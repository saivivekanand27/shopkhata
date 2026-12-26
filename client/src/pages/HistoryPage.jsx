import { useEffect, useState } from 'react';
import { customersApi } from '../api/customers';
import { transactionsApi } from '../api/transactions';
import ErrorMessage from '../components/ErrorMessage';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import TransactionList from '../components/TransactionList';
import { formatKolkataDate } from '../utils/dates';

export default function HistoryPage() {
  const [date, setDate] = useState(formatKolkataDate());
  const [transactions, setTransactions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function load(selectedDate = date) {
    setLoading(true);
    setError('');
    try {
      const [transactionData, customerData] = await Promise.all([
        transactionsApi.list(selectedDate),
        customersApi.list()
      ]);
      setTransactions(transactionData);
      setCustomers(customerData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(date); }, []);

  return (
    <div>
      <PageHeader title="Transaction history" subtitle="Review and edit existing transactions." />
      <div className="card mb-5 flex gap-2">
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="input" />
        <button type="button" onClick={() => load(date)} className="button-secondary">Load</button>
      </div>
      {loading && <LoadingState />}
      <ErrorMessage error={error} />
      {!loading && <TransactionList transactions={transactions} customers={customers} editable />}
    </div>
  );
}
