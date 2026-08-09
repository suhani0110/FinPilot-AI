import { FiInbox } from 'react-icons/fi';

function TransactionTable({ loading, transactions, formatCurrency, onDelete, deletingId }) {
  const formatDate = (value) => {
    if (!value) return '—';

    return new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600 shadow-sm">Loading transactions...</div>;
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0">
          <thead className="bg-slate-50/90">
          <tr>
            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Category</th>
            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Amount</th>
            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Type</th>
            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Date</th>
            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Actions</th>
          </tr>
          </thead>
          <tbody className="bg-white">
            {transactions.length > 0 ? (
              transactions.map((transaction, index) => (
                <tr key={transaction._id} className={`group transition-colors duration-200 ease-out hover:bg-emerald-50/60 ${index !== transactions.length - 1 ? 'border-b border-slate-100' : ''}`}>
                  <td className="px-5 py-4 text-sm font-medium text-slate-800">{transaction.category}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-slate-800">{formatCurrency(transaction.amount)}</td>
                  <td className="px-5 py-4 text-sm text-slate-700">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${transaction.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      {transaction.type === 'income' ? 'Income' : 'Expense'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-700">{formatDate(transaction.date || transaction.createdAt)}</td>
                  <td className="px-5 py-4 text-sm">
                    <button type="button" onClick={() => onDelete(transaction._id)} disabled={deletingId === transaction._id} className="rounded-full border border-red-200 bg-white px-3.5 py-2 text-red-600 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60">
                      {deletingId === transaction._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-6 py-10">
                  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm ring-1 ring-slate-200">
                      <FiInbox className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-800">No transactions found</h3>
                    <p className="mt-2 max-w-md text-sm text-slate-600">Try adjusting your filters or add a new transaction to populate the table.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TransactionTable;