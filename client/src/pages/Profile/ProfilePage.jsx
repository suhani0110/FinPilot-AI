import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiAlertCircle,
  FiArrowDownLeft,
  FiArrowUpRight,
  FiBarChart2,
  FiCalendar,
  FiEdit3,
  FiLogOut,
  FiMail,
  FiPieChart,
  FiRepeat,
  FiSave,
  FiUser,
  FiX,
} from 'react-icons/fi';

import SectionNav from '../../components/layout/SectionNav';
import { useAppPreferences } from '../../context/AppPreferencesContext';
import { getProfile } from '../../services/authService';
import { getBudgets } from '../../services/budgetService';
import { getTransactions } from '../../services/transactionService';

const PROFILE_STORAGE_KEY = 'finpilot-profile-overrides';

function ProfilePage() {
  const { preferences, updatePreferences, formatCurrency } = useAppPreferences();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      setLoading(true);
      setMessage({ type: '', text: '' });

      try {
        const [profileResult, transactionsResult, budgetsResult] = await Promise.allSettled([
          getProfile(),
          getTransactions(),
          getBudgets(),
        ]);

        if (!isMounted) {
          return;
        }

        const apiProfile = profileResult.status === 'fulfilled' ? profileResult.value?.user ?? null : null;
        const apiTransactions = transactionsResult.status === 'fulfilled' ? transactionsResult.value?.transactions ?? [] : [];
        const apiBudgets = budgetsResult.status === 'fulfilled' ? budgetsResult.value?.budgets ?? [] : [];

        let mergedProfile = apiProfile;

        try {
          const storedOverrides = sessionStorage.getItem(PROFILE_STORAGE_KEY);
          if (storedOverrides) {
            const parsedOverrides = JSON.parse(storedOverrides);
            if (parsedOverrides?.fullName && mergedProfile) {
              mergedProfile = { ...mergedProfile, fullName: parsedOverrides.fullName };
            }
          }
        } catch {
          // Ignore storage parsing issues and use the backend profile.
        }

        setProfile(mergedProfile);
        setFullName(mergedProfile?.fullName ?? '');
        setTransactions(apiTransactions);
        setBudgets(apiBudgets);

        const hadFailure = [profileResult, transactionsResult, budgetsResult].some((result) => result.status === 'rejected');

        if (hadFailure) {
          setMessage({
            type: 'error',
            text: 'Some profile data could not be loaded. Showing what is available.',
          });
        }
      } catch (error) {
        if (isMounted) {
          setMessage({
            type: 'error',
            text: error?.response?.data?.message || 'We could not load your profile right now.',
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const createdAtLabel = !profile?.createdAt
    ? 'Not available'
    : new Date(profile.createdAt).toLocaleDateString(preferences.language === 'Hindi' ? 'hi-IN' : 'en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });

  const avatarLabel = useMemo(() => {
    const sourceName = (editing ? fullName : profile?.fullName) || profile?.email || 'FinPilot';
    const parts = String(sourceName).trim().split(/\s+/).filter(Boolean);
    const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');
    return initials || 'FP';
  }, [editing, fullName, profile?.email, profile?.fullName]);

  const totalTransactions = transactions.length;
  const totalBudgets = budgets.length;

  const totalIncome = useMemo(
    () =>
      transactions.reduce((sum, transaction) => {
        if (String(transaction.type || '').toLowerCase() !== 'income') {
          return sum;
        }

        return sum + Number(transaction.amount || 0);
      }, 0),
    [transactions]
  );

  const totalExpenses = useMemo(
    () =>
      transactions.reduce((sum, transaction) => {
        if (String(transaction.type || '').toLowerCase() !== 'expense') {
          return sum;
        }

        return sum + Number(transaction.amount || 0);
      }, 0),
    [transactions]
  );

  const netSavings = totalIncome - totalExpenses;

  const statisticCards = [
    {
      title: 'Total Transactions',
      value: String(totalTransactions),
      icon: <FiRepeat className="h-5 w-5" />,
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      title: 'Total Budgets',
      value: String(totalBudgets),
      icon: <FiPieChart className="h-5 w-5" />,
      accent: 'bg-violet-50 text-violet-600',
    },
    {
      title: 'Total Income',
      value: formatCurrency(totalIncome),
      icon: <FiArrowUpRight className="h-5 w-5" />,
      accent: 'bg-emerald-50 text-emerald-600',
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
      icon: <FiBarChart2 className="h-5 w-5" />,
      accent: netSavings >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Member Since',
      value: createdAtLabel,
      icon: <FiCalendar className="h-5 w-5" />,
      accent: 'bg-slate-100 text-slate-600',
    },
  ];

  const handleEdit = () => {
    setEditing(true);
    setMessage({ type: '', text: '' });
    setFullName(profile?.fullName ?? '');
  };

  const handleCancel = () => {
    setEditing(false);
    setFullName(profile?.fullName ?? '');
    setMessage({ type: '', text: '' });
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const trimmedName = fullName.trim();

    if (!trimmedName) {
      setMessage({ type: 'error', text: 'Full name cannot be empty.' });
      return;
    }

    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const updatedProfile = {
        ...(profile ?? {}),
        fullName: trimmedName,
      };

      setProfile(updatedProfile);
      setEditing(false);

      try {
        sessionStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ fullName: trimmedName }));
      } catch {
        // Keep the page functional even if storage is unavailable.
      }

      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch {
      setMessage({ type: 'error', text: 'We could not update your profile right now.' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    sessionStorage.removeItem(PROFILE_STORAGE_KEY);
    navigate('/login');
  };

  const settingsOptions = [
    { label: 'USD', value: 'USD' },
    { label: 'INR', value: 'INR' },
    { label: 'EUR', value: 'EUR' },
  ];

  const languageOptions = [
    { label: 'English', value: 'English' },
    { label: 'Hindi', value: 'Hindi' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <SectionNav />

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-7 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.25em] text-emerald-600">FinPilot AI</p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">Profile</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                Manage your account details and keep your profile up to date.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-rose-100 hover:shadow-sm dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300 dark:hover:bg-rose-900"
            >
              <FiLogOut className="h-4 w-4" />
              Logout
            </button>
          </div>

          {message.text ? (
            <div
              className={`mt-6 flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm ${
                message.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300'
              }`}
            >
              {message.type === 'success' ? <FiSave className="h-4 w-4" /> : <FiAlertCircle className="h-4 w-4" />}
              <span>{message.text}</span>
            </div>
          ) : null}

          {!loading ? (
            <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
              <div className="flex items-center gap-2">
                <FiBarChart2 className="h-5 w-5 text-emerald-600" />
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Account Statistics</h2>
                  <p className="mt-1 text-sm text-slate-600">A quick snapshot of your financial activity and account history.</p>
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {statisticCards.map((card) => (
                  <div key={card.title} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-600">{card.title}</p>
                      <div className={`rounded-xl p-2 ${card.accent}`}>{card.icon}</div>
                    </div>
                    <p className="mt-4 text-2xl font-semibold text-slate-900">{card.value}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {loading ? (
            <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
              <div className="animate-pulse rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
                <div className="mx-auto h-24 w-24 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="mt-6 h-5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-3 h-4 w-48 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
                <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-12 rounded-2xl bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-12 rounded-2xl bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ) : profile ? (
            <>
              <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-md dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-600 text-2xl font-semibold text-white shadow-sm">
                      {avatarLabel}
                    </div>
                      <h2 className="mt-5 text-2xl font-semibold text-slate-900 dark:text-slate-100">{profile.fullName || 'Your profile'}</h2>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{profile.email}</p>
                  </div>

                  <div className="mt-8 space-y-4">
                      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                        <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Account Created</p>
                        <p className="mt-2 text-sm font-medium text-slate-900 dark:text-slate-100">{createdAtLabel}</p>
                    </div>
                  </div>
                </div>

                  <form onSubmit={handleSave} className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-md dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center gap-2">
                    <FiUser className="h-5 w-5 text-emerald-600" />
                      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Account Details</h2>
                  </div>

                  <div className="mt-6 space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="fullName">
                        Full Name
                      </label>
                      <div className="relative">
                        <FiUser className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="fullName"
                          value={fullName}
                          onChange={(event) => setFullName(event.target.value)}
                          disabled={!editing}
                          className={`w-full rounded-3xl border bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all duration-300 ease-out dark:bg-slate-900 dark:text-slate-100 ${
                            editing
                              ? 'border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-slate-800 dark:focus:ring-emerald-950'
                              : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="email">
                        Email
                      </label>
                      <div className="relative">
                        <FiMail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="email"
                          value={profile.email || ''}
                          readOnly
                          className="w-full cursor-not-allowed rounded-3xl border border-slate-200 bg-slate-100 py-3 pl-11 pr-4 text-sm text-slate-500 outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="createdAt">
                        Account Created Date
                      </label>
                      <div className="relative">
                        <FiCalendar className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="createdAt"
                          value={createdAtLabel}
                          readOnly
                          className="w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-100 py-3 pl-11 pr-4 text-sm text-slate-500 outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      {!editing ? (
                        <button
                          type="button"
                          onClick={handleEdit}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-sm"
                        >
                          <FiEdit3 className="h-4 w-4" />
                          Edit Profile
                        </button>
                      ) : (
                        <>
                          <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
                          >
                            <FiSave className="h-4 w-4" />
                            {saving ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={handleCancel}
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <FiX className="h-4 w-4" />
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </form>
              </div>

              <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-md dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-center gap-2">
                  <FiCalendar className="h-5 w-5 text-emerald-600" />
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Settings</h2>
                </div>

                <div className="mt-6 space-y-5">
                  <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900">
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Dark Mode</p>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Toggle the app theme on this device.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updatePreferences({ darkMode: !preferences.darkMode })}
                      className={`relative h-7 w-14 rounded-full transition ${preferences.darkMode ? 'bg-emerald-600' : 'bg-slate-300'}`}
                      aria-pressed={preferences.darkMode}
                      aria-label="Toggle dark mode"
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${preferences.darkMode ? 'left-8' : 'left-1'}`}
                      />
                    </button>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="currency">
                      Currency
                    </label>
                    <select
                      id="currency"
                      value={preferences.currency}
                      onChange={(event) => updatePreferences({ currency: event.target.value })}
                      className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all duration-300 ease-out focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-emerald-950"
                    >
                      {settingsOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="language">
                      Language
                    </label>
                    <select
                      id="language"
                      value={preferences.language}
                      onChange={(event) => updatePreferences({ language: event.target.value })}
                      className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all duration-300 ease-out focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-emerald-950"
                    >
                      {languageOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
              We could not load your profile right now.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;