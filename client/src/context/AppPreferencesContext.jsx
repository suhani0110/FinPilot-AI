import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'finpilot-app-preferences';

const defaultPreferences = {
  darkMode: false,
  currency: 'USD',
  language: 'English',
};

const supportedCurrencies = ['USD', 'INR', 'EUR'];
const supportedLanguages = ['English', 'Hindi'];

const localeByLanguage = {
  English: 'en-US',
  Hindi: 'hi-IN',
};

const AppPreferencesContext = createContext(null);

function getSystemDarkMode() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readStoredPreferences() {
  if (typeof window === 'undefined') {
    return defaultPreferences;
  }

  try {
    const storedPreferences = localStorage.getItem(STORAGE_KEY);

    if (!storedPreferences) {
      return {
        ...defaultPreferences,
        darkMode: getSystemDarkMode(),
      };
    }

    const parsedPreferences = JSON.parse(storedPreferences);

    return {
      darkMode: Boolean(parsedPreferences?.darkMode),
      currency: supportedCurrencies.includes(parsedPreferences?.currency) ? parsedPreferences.currency : defaultPreferences.currency,
      language: supportedLanguages.includes(parsedPreferences?.language) ? parsedPreferences.language : defaultPreferences.language,
    };
  } catch {
    return defaultPreferences;
  }
}

export function AppPreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(readStoredPreferences);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore persistence failures and keep the app working.
    }

    document.documentElement.classList.toggle('dark', Boolean(preferences.darkMode));
    document.documentElement.style.colorScheme = preferences.darkMode ? 'dark' : 'light';
    document.documentElement.lang = preferences.language === 'Hindi' ? 'hi' : 'en';
  }, [preferences]);

  const updatePreferences = (updates) => {
    setPreferences((currentPreferences) => ({
      ...currentPreferences,
      ...updates,
    }));
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat(localeByLanguage[preferences.language] || 'en-US', {
      style: 'currency',
      currency: preferences.currency,
      maximumFractionDigits: 0,
    }).format(Number(value || 0));

  const value = useMemo(
    () => ({
      preferences,
      updatePreferences,
      formatCurrency,
    }),
    [preferences]
  );

  return <AppPreferencesContext.Provider value={value}>{children}</AppPreferencesContext.Provider>;
}

export function useAppPreferences() {
  const context = useContext(AppPreferencesContext);

  if (!context) {
    throw new Error('useAppPreferences must be used within an AppPreferencesProvider');
  }

  return context;
}
