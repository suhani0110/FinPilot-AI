import { useEffect, useMemo, useState } from 'react';
import { FiArrowDownLeft, FiArrowUpRight, FiBarChart2, FiDollarSign, FiPieChart, FiTrendingUp } from 'react-icons/fi';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import SectionNav from '../../components/layout/SectionNav';
import { useAppPreferences } from '../../context/AppPreferencesContext';
import { getTransactions } from '../../services/transactionService';

function AnalyticsPage() {
  const { formatCurrency } = useAppPreferences();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categoryColors = ['#10b981', '#0ea5e9', '#f97316', '#8b5cf6', '#ef4444', '#14b8a6', '#f59e0b', '#6366f1'];

  useEffect(() => {
    let isMounted = true;

    const loadTransactions = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await getTransactions();

        if (!isMounted) {
          return;
        }

        setTransactions(response?.transactions ?? []);
      } catch (fetchError) {
        if (isMounted) {
          setError(fetchError?.response?.data?.message || 'We could not load analytics right now.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadTransactions();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatDate = (value) => {
    if (!value) {
      return 'No date';
    }

    return new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatMonth = (value) =>
    new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });

  const analytics = useMemo(() => {
    return transactions.reduce(
      (accumulator, transaction) => {
        const amount = Math.abs(Number(transaction.amount || 0));
        const type = String(transaction.type || '').toLowerCase();

        accumulator.totalTransactions += 1;

        if (type === 'income' || (!type && Number(transaction.amount || 0) >= 0)) {
          accumulator.totalIncome += amount;
        } else {
          accumulator.totalExpenses += amount;
        }

        const categoryKey = transaction.category?.trim() || 'Uncategorized';
        const existingCategory = accumulator.categoryTotals.get(categoryKey) ?? 0;
        accumulator.categoryTotals.set(categoryKey, existingCategory + amount);

        return accumulator;
      },
      {
        totalIncome: 0,
        totalExpenses: 0,
        totalTransactions: 0,
        categoryTotals: new Map(),
      }
    );
  }, [transactions]);

  const categoryBreakdown = useMemo(() => {
    return Array.from(analytics.categoryTotals.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((left, right) => right.amount - left.amount)
      .slice(0, 5);
  }, [analytics]);

  const totalIncome = analytics.totalIncome;
  const totalExpenses = analytics.totalExpenses;
  const netSavings = totalIncome - totalExpenses;
  const totalTransactions = analytics.totalTransactions;

  const pieChartData = useMemo(() => {
    return transactions
      .filter((transaction) => String(transaction.type || '').toLowerCase() === 'expense')
      .reduce((accumulator, transaction) => {
        const category = transaction.category?.trim() || 'Uncategorized';
        const amount = Math.abs(Number(transaction.amount || 0));
        const existingItem = accumulator.find((item) => item.name === category);

        if (existingItem) {
          existingItem.value += amount;
          return accumulator;
        }

        accumulator.push({ name: category, value: amount });
        return accumulator;
      }, [])
      .sort((left, right) => right.value - left.value);
  }, [transactions]);

  const barChartData = useMemo(
    () => [
      { name: 'Income', value: totalIncome },
      { name: 'Expense', value: totalExpenses },
    ],
    [totalExpenses, totalIncome]
  );

  const lineChartData = useMemo(() => {
    const monthlyMap = new Map();

    transactions.forEach((transaction) => {
      const isExpense = String(transaction.type || '').toLowerCase() === 'expense';
      if (!isExpense) {
        return;
      }

      const dateValue = transaction.date || transaction.createdAt;
      if (!dateValue) {
        return;
      }

      const monthKey = new Date(dateValue);
      if (Number.isNaN(monthKey.getTime())) {
        return;
      }

      const formattedMonth = formatMonth(monthKey);
      const currentAmount = monthlyMap.get(formattedMonth) ?? 0;
      monthlyMap.set(formattedMonth, currentAmount + Math.abs(Number(transaction.amount || 0)));
    });

    return Array.from(monthlyMap.entries()).map(([month, amount]) => ({ month, amount }));
  }, [transactions]);

  const summaryCards = [
    {
      title: 'Total Income',
      value: formatCurrency(totalIncome),
      icon: <FiArrowUpRight className="h-5 w-5" />,
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(totalExpenses),
      icon: <FiArrowDownLeft className="h-5 w-5" />,
      accent: 'bg-rose-50 text-rose-600',
    },
    {
      title: 'Net Savings',
      value: formatCurrency(netSavings),
      icon: <FiTrendingUp className="h-5 w-5" />,
      accent: netSavings >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Total Transactions',
      value: String(totalTransactions),
      icon: <FiDollarSign className="h-5 w-5" />,
      accent: 'bg-violet-50 text-violet-600',
    },
  ];

  const hasTransactionData = transactions.length > 0;
  const hasExpenseData = pieChartData.length > 0;
  const hasMonthlyTrend = lineChartData.length > 0;

  const renderChartEmptyState = (title, description) => (
    <div className="flex min-h-[18rem] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-gradient-to-br from-slate-50 to-white px-6 py-10 text-center shadow-sm sm:min-h-[20rem]">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 shadow-sm ring-1 ring-emerald-100">
        <FiBarChart2 className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );

  const renderTooltip = (currencyMode = true) => ({ active, payload, label }) => {
    if (!active || !payload?.length) {
      return null;
    }

    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        <p className="mt-1 text-sm text-slate-600">
          {currencyMode ? formatCurrency(payload[0].value) : `${payload[0].value}%`}
        </p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <SectionNav />

        <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow duration-300 ease-out sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium uppercase tracking-[0.25em] text-emerald-600">FinPilot AI</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Analytics overview</h1>
            <p className="max-w-2xl text-sm text-slate-600">
              Review your income, expenses, and savings trends directly from your transaction history.
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 shadow-sm">
            Live transaction analytics
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="mt-4 h-8 w-32 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <div key={card.title} className="group flex h-full min-h-[150px] flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_10px_30px_-22px_rgba(15,23,42,0.28)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_20px_45px_-24px_rgba(16,185,129,0.22)]">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium uppercase tracking-[0.16em] text-slate-500">{card.title}</p>
                  <div className={`rounded-2xl p-2.5 transition-transform duration-300 ease-out group-hover:scale-105 ${card.accent}`}>{card.icon}</div>
                </div>
                <p className="mt-auto pt-5 text-2xl font-semibold tracking-tight text-slate-900">{card.value}</p>
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-8 xl:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_50px_-24px_rgba(15,23,42,0.28)]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <FiPieChart className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-slate-900">Expense by Category</h2>
                <p className="mt-1 text-sm text-slate-600">Category share of your total expenses.</p>
              </div>
            </div>

            <div className="mt-6">
              {!hasTransactionData ? (
                renderChartEmptyState('No transaction data yet', 'Add transactions to see category spending distribution.')
              ) : !hasExpenseData ? (
                renderChartEmptyState('No expenses recorded', 'This chart only appears when expense transactions exist.')
              ) : (
                <div className="h-[19rem] sm:h-[22rem] lg:h-[24rem]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={60}
                        outerRadius={105}
                        paddingAngle={3}
                        label={({ percent }) => `${Math.round(percent * 100)}%`}
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={entry.name} fill={categoryColors[index % categoryColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={renderTooltip(true)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_50px_-24px_rgba(15,23,42,0.28)]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <FiBarChart2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-slate-900">Income vs Expense</h2>
                <p className="mt-1 text-sm text-slate-600">Compare your income and expense totals.</p>
              </div>
            </div>

            <div className="mt-6">
              {!hasTransactionData ? (
                renderChartEmptyState('No transaction data yet', 'Add transactions to compare income and expense totals.')
              ) : (
                <div className="h-[19rem] sm:h-[22rem] lg:h-[24rem]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barChartData} margin={{ top: 10, right: 12, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                      <YAxis width={56} tickFormatter={(value) => `${value / 1000}k`} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <Tooltip content={renderTooltip(true)} />
                      <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                        <Cell fill="#10b981" />
                        <Cell fill="#ef4444" />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_50px_-24px_rgba(15,23,42,0.28)] xl:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <FiTrendingUp className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-slate-900">Monthly Spending Trend</h2>
                <p className="mt-1 text-sm text-slate-600">Expense totals grouped by month.</p>
              </div>
            </div>

            <div className="mt-6">
              {!hasTransactionData ? (
                renderChartEmptyState('No transaction data yet', 'Add transactions to view monthly spending trends.')
              ) : !hasMonthlyTrend ? (
                renderChartEmptyState('No monthly spending data yet', 'Expense transactions with dates are needed for this chart.')
              ) : (
                <div className="h-[19rem] sm:h-[22rem] lg:h-[24rem]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lineChartData} margin={{ top: 10, right: 12, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} minTickGap={24} />
                      <YAxis width={56} tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <Tooltip content={renderTooltip(true)} />
                      <Line
                        type="monotone"
                        dataKey="amount"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#10b981' }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;