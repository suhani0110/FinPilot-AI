import {
  FiDollarSign,
  FiCpu,
  FiPieChart,
  FiBarChart2,
} from "react-icons/fi";

const features = [
  {
    title: 'Expense Tracking',
    description: 'Track your daily income and expenses effortlessly.',
    icon: FiDollarSign,
  },
  {
    title: 'AI Financial Insights',
    description: 'Receive smart recommendations powered by AI.',
    icon: FiCpu,
  },
  {
    title: 'Smart Budget Planner',
    description: 'Set monthly budgets and monitor your progress.',
    icon: FiPieChart,
  },
  {
    title: 'Analytics Dashboard',
    description: 'Visualize your spending with beautiful charts.',
    icon: FiBarChart2,
  },
];

function Features() {
  return (
    <section id="features" className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            Everything You Need to Manage Your Finances
          </h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            Powerful AI-driven tools to help you save, track and grow your money.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/30"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 transition duration-300 group-hover:bg-emerald-500 group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {feature.description}
                </p>
                <div className="mt-5 h-1 w-12 rounded-full bg-emerald-200 group-hover:bg-emerald-500" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Features;