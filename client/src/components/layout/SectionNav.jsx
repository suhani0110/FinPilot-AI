import { NavLink, Link } from 'react-router-dom';
import { FiBarChart2, FiCpu, FiGrid, FiPieChart, FiRepeat, FiUser } from 'react-icons/fi';

const sectionLinks = [
  { name: 'Dashboard', to: '/dashboard', icon: FiGrid },
  { name: 'Transactions', to: '/transactions', icon: FiRepeat },
  { name: 'Budget', to: '/budget', icon: FiPieChart },
  { name: 'Analytics', to: '/analytics', icon: FiBarChart2 },
  { name: 'AI', to: '/ai', icon: FiCpu },
  { name: 'Profile', to: '/profile', icon: FiUser },
];

function SectionNav() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:px-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Link
          to="/"
          className="flex items-center gap-3 text-lg font-semibold tracking-tight text-slate-900 transition hover:text-emerald-600 dark:text-slate-100 dark:hover:text-emerald-400"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white shadow-sm">
            F
          </span>
          <span>FinPilot AI</span>
        </Link>

        <div className="flex flex-wrap gap-2">
          {sectionLinks.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.name}
                to={link.to}
                className={({ isActive }) =>
                  [
                    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition',
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-400',
                  ].join(' ')
                }
              >
                <Icon className="h-4 w-4" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default SectionNav;