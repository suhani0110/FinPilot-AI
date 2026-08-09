import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import SectionNav from '../../components/layout/SectionNav';
import TransactionForm from '../../components/transactions/TransactionForm';
import TransactionTable from '../../components/transactions/TransactionTable';
import TransactionToolbar from '../../components/transactions/TransactionToolbar';
import { useAppPreferences } from '../../context/AppPreferencesContext';
import { createTransaction, deleteTransaction, getTransactions } from '../../services/transactionService';
import { exportTransactionsCsv } from '../../utils/exportCsv';
import { exportTransactionsPdf } from '../../utils/exportPdf';

function TransactionsPage() {
  const { formatCurrency } = useAppPreferences();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [transactionFilter, setTransactionFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: '',
    type: '',
    date: '',
    notes: '',
  });

  const fetchTransactions = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getTransactions();
      setTransactions(response?.transactions || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void (async () => {
      await fetchTransactions();
    })();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (error) {
      setError('');
    }

    if (success) {
      setSuccess('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim() || !formData.amount || !formData.category.trim() || !formData.type) {
      setError('Title, amount, category, and type are required.');
      return;
    }

    const amountValue = Number(formData.amount);

    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      setError('Amount must be a positive number.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await createTransaction({
        ...formData,
        title: formData.title.trim(),
        category: formData.category.trim(),
        amount: amountValue,
      });

      setSuccess('Transaction added successfully.');
      toast.success('Transaction added');
      setFormData({
        title: '',
        amount: '',
        category: '',
        type: '',
        date: '',
        notes: '',
      });
      await fetchTransactions();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to add transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);

    try {
      await deleteTransaction(id);
      await fetchTransactions();
      toast.success('Transaction deleted');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete transaction.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matchesType = (transaction) => transactionFilter === 'all' || String(transaction.type || '').toLowerCase() === transactionFilter;

    if (!query) {
      return transactions.filter(matchesType);
    }

    return transactions.filter((transaction) => {
      const title = String(transaction.title || '').toLowerCase();
      const category = String(transaction.category || '').toLowerCase();

      return matchesType(transaction) && (title.includes(query) || category.includes(query));
    });
  }, [searchQuery, transactionFilter, transactions]);

  const sortedTransactions = useMemo(() => {
    return [...filteredTransactions].sort((left, right) => {
      const leftDate = new Date(left.date || left.createdAt).getTime();
      const rightDate = new Date(right.date || right.createdAt).getTime();
      const leftAmount = Number(left.amount || 0);
      const rightAmount = Number(right.amount || 0);

      if (sortBy === 'oldest') return leftDate - rightDate;
      if (sortBy === 'highest') return rightAmount - leftAmount;
      if (sortBy === 'lowest') return leftAmount - rightAmount;
      return rightDate - leftDate;
    });
  }, [filteredTransactions, sortBy]);

  const handleExportCsv = () => {
    if (!transactions.length) return setError('No transactions available to export.');
    exportTransactionsCsv(transactions);
    setSuccess('Transactions exported successfully.');
    toast.success('Export successful');
  };

  const handleExportPdf = () => {
    if (!transactions.length) return setError('No transactions available to export.');
    exportTransactionsPdf(transactions, { formatCurrency });
    setSuccess('Transactions exported successfully.');
    toast.success('Export successful');
  };

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <SectionNav />

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow duration-300 ease-out sm:p-8">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <h1 className="text-3xl font-semibold tracking-tight text-slate-800">Transactions</h1>
              <p className="max-w-2xl text-sm text-slate-600">Manage your income and expense records from a cleaner, more focused workspace.</p>
            </div>
          </div>

          <TransactionToolbar
            error={error}
            success={success}
            onExportCsv={handleExportCsv}
            onExportPdf={handleExportPdf}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            transactionFilter={transactionFilter}
            onFilterChange={setTransactionFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          <div className="mt-6">
            <TransactionForm formData={formData} onChange={handleChange} onSubmit={handleSubmit} submitting={submitting} />
          </div>

          <div className="mt-6">
            <TransactionTable loading={loading} transactions={sortedTransactions} formatCurrency={formatCurrency} onDelete={handleDelete} deletingId={deletingId} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default TransactionsPage;
