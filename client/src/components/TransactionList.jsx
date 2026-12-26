import { Link } from 'react-router-dom';
import { formatRupees } from '../utils/currency';
import { formatBusinessDate } from '../utils/dates';

export default function TransactionList({ transactions, customers = [], editable = false }) {
  const names = Object.fromEntries(customers.map((customer) => [customer._id, customer.name]));
  if (!transactions.length) {
    return <p className="rounded-2xl border border-dashed border-sand p-6 text-center text-secondary">No transactions for this date.</p>;
  }
  return (
    <div className="space-y-3">
      {transactions.map((transaction) => (
        <article key={transaction._id} className="card flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-ink">
                {transaction.type === 'SALE'
                  ? 'Sale'
                  : transaction.type === 'REPAYMENT'
                    ? 'Payment received'
                    : 'Expense'}
              </span>
              <span className="rounded-full bg-ivory px-2 py-1 text-xs font-semibold text-secondary">
                {transaction.paymentMethod}
              </span>
            </div>
            <p className="mt-1 text-sm text-secondary">
              {transaction.customerId ? names[transaction.customerId] || 'Customer' : ''}
              {transaction.note ? `${transaction.customerId ? ' · ' : ''}${transaction.note}` : ''}
            </p>
            <p className="mt-1 text-xs text-secondary">{formatBusinessDate(transaction.businessDate)}</p>
          </div>
          <div className="text-right">
            <p className="font-bold tabular-nums text-ink">{formatRupees(transaction.amount)}</p>
            {editable && (
              <Link
                to={`/app/history/${transaction._id}`}
                state={{ transaction }}
                className="mt-2 inline-block text-sm font-semibold text-terracotta"
              >
                Edit
              </Link>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
