import { useState } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';

const navLinks = [
  { name: 'Features', href: '#features' },
  { name: 'How It Works', href: '#how-it-works' },
  { name: 'AI Assistant', href: '#ai-assistant' },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <a href="#" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900 transition hover:text-emerald-600">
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
              className="text-sm font-medium text-slate-600 transition duration-200 hover:text-emerald-600"
            >
              {link.name}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="#login"
            className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition duration-200 hover:bg-emerald-50 hover:text-emerald-600"
          >
            Login
          </a>
          <a
            href="#get-started"
            className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition duration-200 hover:bg-emerald-600"
          >
            Get Started
          </a>
        </div>

        <button
          type="button"
          className="rounded-full p-2 text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-600 md:hidden"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {isOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-sm md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-600"
                onClick={() => setIsOpen(false)}
              >
                {link.name}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2">
              <a
                href="#login"
                className="rounded-full px-4 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-600"
                onClick={() => setIsOpen(false)}
              >
                Login
              </a>
              <a
                href="#get-started"
                className="rounded-full bg-emerald-500 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-emerald-600"
                onClick={() => setIsOpen(false)}
              >
                Get Started
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
