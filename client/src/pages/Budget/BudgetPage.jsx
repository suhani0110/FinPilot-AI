import { useEffect, useState } from 'react';
import { FiAlertCircle, FiCalendar, FiCheckCircle, FiDollarSign, FiEdit3, FiPieChart, FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

import SectionNav from '../../components/layout/SectionNav';
import { useAppPreferences } from '../../context/AppPreferencesContext';
import {
  createBudget,
  deleteBudget,
  getBudgets,
  updateBudget,
} from '../../services/budgetService';

const monthOptions = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function BudgetPage() {
  const { formatCurrency } = useAppPreferences();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    month: monthOptions[new Date().getMonth()],
  });
  const [editingId, setEditingId] = useState('');

  const loadBudgets = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await getBudgets();
      setBudgets(response?.budgets ?? []);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error?.response?.data?.message || 'We could not load your budgets right now.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBudgets();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.category.trim() || !formData.amount || !formData.month) {
      setMessage({ type: 'error', text: 'Please complete all required fields.' });
      return;
    }

    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      if (editingId) {
        await updateBudget(editingId, {
          category: formData.category.trim(),
          amount: Number(formData.amount),
          month: formData.month,
        });
          setMessage({ type: 'success', text: 'Budget updated successfully.' });
          toast.success('Budget updated');
      } else {
        await createBudget({
          category: formData.category.trim(),
          amount: Number(formData.amount),
          month: formData.month,
        });
        setMessage({ type: 'success', text: 'Budget created successfully.' });
        toast.success('Budget created');
      }

      window.dispatchEvent(new Event('budgets:updated'));

      setFormData({
        category: '',
        amount: '',
        month: monthOptions[new Date().getMonth()],
      });
      setEditingId('');
      await loadBudgets();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error?.response?.data?.message || 'Something went wrong while saving your budget.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (budget) => {
    setEditingId(budget._id);
    setFormData({
      category: budget.category,
      amount: budget.amount,
      month: budget.month,
    });
    setMessage({ type: '', text: '' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this budget?')) {
      return;
    }

    setDeletingId(id);
    setMessage({ type: '', text: '' });

    try {
      await deleteBudget(id);
      window.dispatchEvent(new Event('budgets:updated'));
      setMessage({ type: 'success', text: 'Budget deleted successfully.' });
      toast.success('Budget deleted');
      await loadBudgets();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error?.response?.data?.message || 'We could not delete the budget.',
      });
    } finally {
      setDeletingId('');
    }
  };

  const resetForm = () => {
    setEditingId('');
    setFormData({
      category: '',
      amount: '',
      month: monthOptions[new Date().getMonth()],
    });
    setMessage({ type: '', text: '' });
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <SectionNav />

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow duration-300 ease-out sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium uppercase tracking-[0.25em] text-emerald-600">Budget Management</p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Plan your monthly spending</h1>
              <p className="max-w-2xl text-sm text-slate-600">
                Create, adjust, and track your spending limits with a clean and simple budgeting workspace.
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 shadow-sm">
              {budgets.length} active budget{budgets.length === 1 ? '' : 's'}
            </div>
          </div>
        </div>

        {message.text ? (
          <div className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm ${message.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
            {message.type === 'success' ? <FiCheckCircle className="h-4 w-4" /> : <FiAlertCircle className="h-4 w-4" />}
            <span>{message.text}</span>
          </div>
        ) : null}

        <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_50px_-24px_rgba(15,23,42,0.28)]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <FiPlus className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900">{editingId ? 'Edit Budget' : 'Add New Budget'}</h2>
            </div>

            <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="category">
                  Category
                </label>
                <input
                  id="category"
                  type="text"
                  value={formData.category}
                  onChange={(event) => setFormData({ ...formData, category: event.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition-all duration-300 ease-out placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                  placeholder="e.g. Groceries"
                />
              </div>

              <div className="space-y-2">
                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="amount">
                  Monthly Budget Amount
                </label>
                <div className="relative">
                  <FiDollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="amount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.amount}
                    onChange={(event) => setFormData({ ...formData, amount: event.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition-all duration-300 ease-out placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="month">
                  Month
                </label>
                <div className="relative">
                  <FiCalendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <select
                    id="month"
                    value={formData.month}
                    onChange={(event) => setFormData({ ...formData, month: event.target.value })}
                    className="w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition-all duration-300 ease-out focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                  >
                    {monthOptions.map((month) => (
                      <option key={month} value={month}>
                        {month}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Budget' : 'Save Budget'}
                </button>
                {editingId ? (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_50px_-24px_rgba(15,23,42,0.28)]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <FiPieChart className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900">Your Budgets</h2>
            </div>

            {loading ? (
              <div className="mt-6 space-y-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="h-28 animate-pulse rounded-3xl bg-slate-100" />
                ))}
              </div>
            ) : budgets.length ? (
              <div className="mt-6 space-y-4">
                {budgets.map((budget) => {
                  const percent = Number(budget.percentage || 0);
                  const remaining = Number(budget.remaining || 0);

                  return (
                    <div key={budget._id} className="group rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-[0_10px_30px_-24px_rgba(15,23,42,0.35)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-200 hover:bg-white hover:shadow-[0_20px_45px_-24px_rgba(16,185,129,0.22)]">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-base font-semibold text-slate-900">{budget.category}</h3>
                            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                              {budget.month}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-slate-600">Budget Amount: {formatCurrency(budget.amount)}</p>
                          <p className="mt-1 text-sm text-slate-500">Remaining Budget: {formatCurrency(remaining)} · Spent: {formatCurrency(budget.spent || 0)} </p>
                        </div>
                        <div className="flex items-center gap-2 self-start">
                          <button
                            type="button"
                            onClick={() => handleEdit(budget)}
                            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-emerald-500 hover:text-emerald-600 hover:shadow-sm"
                            aria-label={`Edit ${budget.category}`}
                          >
                            <FiEdit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(budget._id)}
                            disabled={deletingId === budget._id}
                            className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-rose-600 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-rose-100 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
                            aria-label={`Delete ${budget.category}`}
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-5">
                        <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
                          <span>Progress</span>
                          <span className="font-medium text-slate-700">{percent}%</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                          <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-500 to-teal-500 transition-all duration-500 ease-out" style={{ width: `${Math.min(percent, 100)}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-white px-6 py-12 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 shadow-sm">
                  <FiPieChart className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">No budgets yet</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600">Create your first budget to start planning monthly spending and tracking limits.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default BudgetPage;
