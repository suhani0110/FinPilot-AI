import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowDownLeft,
  FiArrowUpRight,
  FiDollarSign,
  FiPieChart,
  FiTrendingUp,
  FiZap,
} from 'react-icons/fi';

import {
  getCategoryAnalytics,
  getDashboardSummary,
  getMonthlyAnalytics,
} from '../../services/dashboardService';

import { getBudgets } from '../../services/budgetService';
import { getTransactions } from '../../services/transactionService';
import SectionNav from '../../components/layout/SectionNav';
import { useAppPreferences } from '../../context/AppPreferencesContext';
import { formatInrCurrency } from '../../utils/formatInrCurrency';

function DashboardPage() {
  const { formatCurrency } = useAppPreferences();
  const [summary, setSummary] = useState(null);
  const [monthlyAnalytics, setMonthlyAnalytics] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      setLoading(true);
      setError('');

      try {
        const [summaryResult, monthlyResult, categoryResult, transactionsResult, budgetsResult] =
          await Promise.allSettled([
            getDashboardSummary(),
            getMonthlyAnalytics(),
            getCategoryAnalytics(),
            getTransactions(),
            getBudgets(),

          ]);

        if (!isMounted) {
          return;
        }

        setSummary(summaryResult.status === 'fulfilled' ? summaryResult.value?.summary ?? null : null);
        setMonthlyAnalytics(monthlyResult.status === 'fulfilled' ? monthlyResult.value?.analytics ?? [] : []);
        setTransactions(transactionsResult.status === 'fulfilled' ? transactionsResult.value?.transactions ?? [] : []);
        setBudgets(budgetsResult.status === 'fulfilled' ? budgetsResult.value?.budgets ?? [] : []);
        

        const hadFailures = [summaryResult, monthlyResult, categoryResult, transactionsResult, budgetsResult].some(
          (result) => result.status === 'rejected'
        );

        if (hadFailures) {
          setError('Some dashboard data could not be loaded. Showing what is available.');
        }
      } catch {
        if (isMounted) {
          setError('We could not load your dashboard right now. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const handleBudgetChange = () => {
      loadDashboardData();
    };

    loadDashboardData();
    window.addEventListener('budgets:updated', handleBudgetChange);

    return () => {
      isMounted = false;
      window.removeEventListener('budgets:updated', handleBudgetChange);
    };
  }, []);

  const monthlySavings = useMemo(() => {
    if (!monthlyAnalytics.length) {
      return 0;
    }

    const latestMonth = monthlyAnalytics[monthlyAnalytics.length - 1];
    return Number(latestMonth?.income || 0) - Number(latestMonth?.expenses || 0);
  }, [monthlyAnalytics]);

  const budgetProgress = useMemo(() => {
    return budgets
      .map((budget) => {
        const spentAmount = transactions.reduce((sum, transaction) => {
          if (transaction.type !== 'expense') {
            return sum;
          }

          const transactionMonth = new Date(transaction.date || transaction.createdAt).toLocaleString('en-US', {
            month: 'long',
          });

          if (
            transaction.category?.toLowerCase() === budget.category?.toLowerCase() &&
            transactionMonth.toLowerCase() === budget.month?.toLowerCase()
          ) {
            return sum + Number(transaction.amount || 0);
          }

          return sum;
        }, 0);

        const budgetAmount = Number(budget.amount || 0);
        const percent = budgetAmount > 0 ? Math.min((spentAmount / budgetAmount) * 100, 100) : 0;

        return {
          ...budget,
          spentAmount,
          remainingAmount: Math.max(budgetAmount - spentAmount, 0),
          percent,
        };
      })
      .sort((a, b) => b.percent - a.percent);
  }, [budgets, transactions]);

  const displayedBudgets = budgetProgress.slice(0, 3);
  const showViewAllBudgets = budgetProgress.length > 3;

  const getBudgetStatus = (percent) => {
    if (percent >= 100) {
      return {
        badgeClass: 'bg-rose-100 text-rose-700',
        barClass: 'bg-rose-500',
        label: 'Budget Exceeded',
      };
    }

    if (percent >= 90) {
      return {
        badgeClass: 'bg-amber-100 text-amber-700',
        barClass: 'bg-amber-500',
        label: `${Math.round(percent)}%`,
      };
    }

    if (percent >= 70) {
      return {
        badgeClass: 'bg-yellow-100 text-yellow-700',
        barClass: 'bg-yellow-500',
        label: `${Math.round(percent)}%`,
      };
    }

    return {
      badgeClass: 'bg-emerald-100 text-emerald-700',
      barClass: 'bg-emerald-500',
      label: `${Math.round(percent)}%`,
    };
  };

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

  const summaryCards = [
    {
      title: 'Total Balance',
      value: summary ? formatCurrency(summary.currentBalance) : formatInrCurrency(0),
      icon: <FiDollarSign className="h-5 w-5" />,
      accent: 'bg-emerald-50 text-emerald-600',
      iconWrap: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-emerald-200/70',
      badge: 'Live',
      badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    },
    {
      title: 'Total Income',
      value: summary ? formatCurrency(summary.totalIncome) : formatInrCurrency(0),
      icon: <FiArrowUpRight className="h-5 w-5" />,
      accent: 'bg-sky-50 text-sky-600',
      iconWrap: 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-emerald-200/70',
      badge: 'Inflow',
      badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    },
    {
      title: 'Total Expenses',
      value: summary ? formatCurrency(summary.totalExpense) : formatInrCurrency(0),
      icon: <FiArrowDownLeft className="h-5 w-5" />,
      accent: 'bg-rose-50 text-rose-600',
      iconWrap: 'bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow-rose-200/70',
      badge: 'Outflow',
      badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    },
    {
      title: 'Monthly Savings',
      value:  summary
        ? formatCurrency(summary.monthlySavings)
        : formatCurrency(0),
      icon: <FiTrendingUp className="h-5 w-5" />,
      accent: 'bg-violet-50 text-violet-600',
      iconWrap: 'bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-500 text-white shadow-emerald-200/70',
      badge: monthlySavings >= 0 ? 'Positive' : 'Review',
      badgeClass: monthlySavings >= 0 ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <SectionNav />

        <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow duration-300 ease-out sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.25em] text-emerald-600"> Welcome Back</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Your financial command center</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Track balances, monitor budgets, and surface useful AI guidance from your connected accounts.
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
           <p className="text-xs text-slate-500">Today</p>
              <p className="font-semibold">
                  {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  })}
               </p>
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
              <div key={index} className="animate-pulse rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="h-5 w-28 rounded-full bg-slate-200" />
                <div className="mt-5 flex items-end justify-between gap-4">
                  <div>
                    <div className="h-4 w-20 rounded bg-slate-200" />
                    <div className="mt-3 h-9 w-36 rounded bg-slate-200" />
                  </div>
                  <div className="h-12 w-12 rounded-2xl bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <div
                key={card.title}
                className="group flex h-full min-h-[180px] flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_10px_40px_-18px_rgba(15,23,42,0.25)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_50px_-18px_rgba(16,185,129,0.35)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3">
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${card.badgeClass}`}>
                      {card.badge}
                    </span>
                    <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">{card.title}</p>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.iconWrap} transition-transform duration-300 ease-out group-hover:scale-105`}>
                    {card.icon}
                  </div>
                </div>
                <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                  <p className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-[2rem]">{card.value}</p>
                  <div className={`rounded-full px-3 py-1 text-xs font-medium ${card.badgeClass}`}>Healthy</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Recent Transactions</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Your latest activity from the backend.</p>
              </div>
            </div>

            {loading ? (
              <div className="mt-6 space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-20 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-800" />
                ))}
              </div>
            ) : transactions.length ? (
              <div className="mt-6 space-y-4">
                {transactions.slice(0, 5).map((transaction) => (
                  <div
                    key={transaction._id}
                    className="group rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-[0_10px_30px_-22px_rgba(15,23,42,0.35)] transition duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(16,185,129,0.28)] dark:border-slate-800 dark:bg-slate-950"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition duration-300 group-hover:scale-105 ${
                            transaction.type === 'income'
                              ? 'from-emerald-500 to-emerald-600 shadow-emerald-200/70'
                              : 'from-rose-500 to-orange-500 shadow-rose-200/70'
                          }`}
                        >
                          {transaction.type === 'income' ? <FiArrowUpRight className="h-5 w-5" /> : <FiArrowDownLeft className="h-5 w-5" />}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">{transaction.title}</p>
                            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                              {transaction.category}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{formatDate(transaction.date || transaction.createdAt)}</p>
                        </div>
                      </div>

                      <div className="sm:text-right">
                        <p
                          className={`text-lg font-semibold tracking-tight sm:text-xl ${
                            transaction.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </p>
                        <p className="mt-1 text-xs font-medium uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
                          {transaction.type === 'income' ? 'Income' : 'Expense'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-3xl border border-dashed border-emerald-200 bg-gradient-to-br from-emerald-50 to-white px-5 py-10 text-center shadow-sm dark:border-slate-700 dark:from-slate-950 dark:to-slate-900">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                  <FiDollarSign className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">No transactions yet</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-300">
                  Start tracking your income and expenses to see your latest activity here.
                </p>
                <Link
                  to="/transactions"
                  className="mt-5 inline-flex items-center justify-center rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg"
                >
                  Add Transaction
                </Link>
              </div>
            )}
          </section>

          <section className="space-y-8">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-200/70">
                    <FiPieChart className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Current Budget Progress</h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Track spending against each monthly budget at a glance.</p>
                  </div>
                </div>
                <div className="hidden rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-900 sm:inline-flex">
                  Live progress
                </div>
              </div>

              {loading ? (
                <div className="mt-6 space-y-4">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="h-32 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-800" />
                  ))}
                </div>
              ) : budgetProgress.length ? (
                <div className="mt-6 space-y-4">
                  {displayedBudgets.map((budget) => {
                    const percent = Math.round(budget.percent);
                    const budgetStatus = getBudgetStatus(percent);
                    const exceededAmount = Math.max(budget.spentAmount - budget.amount, 0);

                    return (
                      <div
                        key={budget._id}
                        className="group rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-[0_10px_30px_-24px_rgba(15,23,42,0.45)] transition duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(16,185,129,0.25)] dark:border-slate-800 dark:bg-slate-950"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">{budget.category}</p>
                              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                                {budget.month}
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                              {Math.round(percent)} of your category budget used this month.
                            </p>
                          </div>
                          <div className={`inline-flex items-center gap-2 self-start rounded-full px-3 py-1 text-xs font-semibold ${budgetStatus.badgeClass}`}>
                            <span className={`h-2 w-2 rounded-full ${budget.spentAmount > budget.amount ? 'bg-rose-500' : percent >= 90 ? 'bg-amber-500' : percent >= 70 ? 'bg-yellow-500' : 'bg-emerald-500'}`} />
                            {budgetStatus.label}
                          </div>
                        </div>

                        <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2 dark:text-slate-300">
                          <div className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-100 dark:bg-slate-900/70 dark:ring-slate-800">
                            <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Monthly Budget</p>
                            <p className="mt-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">{formatCurrency(budget.amount)}</p>
                          </div>
                          <div className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-100 dark:bg-slate-900/70 dark:ring-slate-800">
                            <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Amount Spent</p>
                            <p className="mt-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">{formatCurrency(budget.spentAmount)}</p>
                          </div>
                          <div className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-100 dark:bg-slate-900/70 dark:ring-slate-800">
                            <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Remaining</p>
                            <p className={`mt-2 text-lg font-semibold tracking-tight ${budget.spentAmount > budget.amount ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                              {formatCurrency(budget.remainingAmount)}
                            </p>
                          </div>
                          <div className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-100 dark:bg-slate-900/70 dark:ring-slate-800">
                            <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Percentage Used</p>
                            <p className="mt-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">{percent}%</p>
                          </div>
                        </div>

                        <div className="mt-5">
                          <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                            <span>Progress</span>
                            <span>{budget.spentAmount > budget.amount ? 'Budget Exceeded' : `${percent}%`}</span>
                          </div>
                          <div className="h-3 rounded-full bg-slate-200 shadow-inner dark:bg-slate-800">
                            <div
                              className={`h-3 rounded-full transition-all duration-700 ease-out ${
                                budget.spentAmount > budget.amount ? 'bg-gradient-to-r from-rose-500 to-orange-500' : budgetStatus.barClass
                              }`}
                              style={{ width: `${Math.min(percent, 100)}%` }}
                            />
                          </div>
                          {budget.spentAmount > budget.amount ? (
                            <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                              Exceeded by {formatCurrency(exceededAmount)}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}

                  {showViewAllBudgets ? (
                    <Link
                      to="/budget"
                      className="flex items-center justify-center rounded-full border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition duration-300 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-sm dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      View All Budgets
                    </Link>
                  ) : null}
                </div>
              ) : (
                  <div className="mt-6 rounded-3xl border border-dashed border-emerald-200 bg-gradient-to-br from-emerald-50 to-white px-5 py-10 text-center shadow-sm dark:border-slate-700 dark:from-slate-950 dark:to-slate-900">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                      <FiPieChart className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">No budget progress yet</h3>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-300">
                      Create a monthly budget to start tracking spending, remaining amounts, and usage percentages here.
                    </p>
                </div>
              )}
            </div>

          </section>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
