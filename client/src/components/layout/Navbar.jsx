import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { useAppPreferences } from '../../context/AppPreferencesContext';

const navLinks = [
  { name: 'Features', href: '#features' },
  { name: 'How It Works', href: '#how-it-works' },
  { name: 'AI Preview', href: '#ai-preview' },
  { name: 'Testimonials', href: '#testimonials' },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { preferences, updatePreferences } = useAppPreferences();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-slate-800/80 dark:bg-slate-950/95">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <a href="#" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900 transition hover:text-emerald-600 dark:text-slate-100 dark:hover:text-emerald-400">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white shadow-sm">
            F
          </span>
          <span>FinPilot AI</span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="group relative text-sm font-medium text-slate-600 transition duration-200 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400"
            >
              <span>{link.name}</span>
              <span className="absolute -bottom-1 left-0 h-0.5 w-0 rounded-full bg-emerald-500 transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => updatePreferences({ darkMode: !preferences.darkMode })}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-emerald-400"
            aria-pressed={preferences.darkMode}
            aria-label="Toggle dark mode"
          >
            {preferences.darkMode ? <FiSun className="h-4 w-4" /> : <FiMoon className="h-4 w-4" />}
            <span>{preferences.darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <Link
            to="/login"
            className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition duration-200 hover:bg-emerald-50 hover:text-emerald-600 dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-emerald-400"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition duration-200 hover:bg-emerald-600"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          className="rounded-full p-2 text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-600 dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-emerald-400 md:hidden"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {isOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => updatePreferences({ darkMode: !preferences.darkMode })}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-emerald-400"
              aria-pressed={preferences.darkMode}
              aria-label="Toggle dark mode"
            >
              {preferences.darkMode ? <FiSun className="h-4 w-4" /> : <FiMoon className="h-4 w-4" />}
              <span>{preferences.darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-600 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-emerald-400"
                onClick={() => setIsOpen(false)}
              >
                {link.name}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2">
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-600 dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-emerald-400"
                onClick={() => setIsOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-emerald-500 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                onClick={() => setIsOpen(false)}
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
