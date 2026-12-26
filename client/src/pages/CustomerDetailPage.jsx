import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { customersApi } from '../api/customers';
import ErrorMessage from '../components/ErrorMessage';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import TransactionList from '../components/TransactionList';
import { formatRupees } from '../utils/currency';

export default function CustomerDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customersApi.get(id).then(setData).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [id]);

  return (
    <div>
      <PageHeader title="Customer history" back="/app/khata" />
      {loading && <LoadingState />}
      <ErrorMessage error={error} />
      {data && (
        <>
          <section className="card mb-5">
            <h1 className="text-xl font-bold text-ink">{data.customer.name}</h1>
            <p className="text-secondary">{data.customer.phone || 'No phone number'}</p>
            <p className="mt-4 text-sm text-secondary">Outstanding credit</p>
            <p className="text-3xl font-bold tabular-nums text-terracotta">{formatRupees(data.outstanding)}</p>
            <Link to="/app/payments/new" className="button-primary mt-4 inline-block">Receive payment</Link>
          </section>
          <h2 className="mb-3 text-lg font-bold text-ink">Credit sales and repayments</h2>
          <TransactionList transactions={data.history} />
        </>
      )}
    </div>
  );
}
