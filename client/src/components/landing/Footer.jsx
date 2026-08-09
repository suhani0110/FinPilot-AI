import { FiGithub, FiLinkedin, FiTwitter } from 'react-icons/fi';

const quickLinks = ['Home', 'Features', 'About', 'Contact'];

const socialLinks = [
  { name: 'GitHub', icon: FiGithub, href: '#' },
  { name: 'LinkedIn', icon: FiLinkedin, href: '#' },
  { name: 'Twitter', icon: FiTwitter, href: '#' },
];

function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-900 px-4 py-12 text-slate-300 dark:border-slate-800 dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-sm">
          <h2 className="text-xl font-semibold text-white dark:text-slate-100">FinPilot AI</h2>
          <p className="mt-3 text-sm leading-7 text-slate-400 dark:text-slate-400">
            AI-powered personal finance assistant.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-200 dark:text-slate-100">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            {quickLinks.map((link) => (
              <li key={link}>
                <a
                  href="#"
                  className="transition duration-200 hover:text-emerald-400"
                >
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-200 dark:text-slate-100">
            Follow Us
          </h3>
          <div className="mt-4 flex gap-3">
            {socialLinks.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.name}
                  href={social.href}
                  aria-label={social.name}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-slate-200 transition duration-200 hover:border-emerald-400 hover:text-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Icon className="h-5 w-5" />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
        © 2026 FinPilot AI. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;