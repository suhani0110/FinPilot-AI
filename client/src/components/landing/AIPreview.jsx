import { FiMessageCircle, FiCpu } from 'react-icons/fi';

import { formatInrCurrency } from '../../utils/formatInrCurrency';

function AIPreview() {
  return (
    <section id="ai-preview" className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-[0.95fr_1.05fr] lg:p-12">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
            <FiCpu className="h-4 w-4" />
            AI Assistant Preview
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            Ask FinPilot anything about your money
          </h2>
          <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">
            Get instant guidance on spending patterns, budget health, and smarter saving ideas.
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 shadow-inner dark:border-slate-800 dark:bg-slate-950">
          <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white">
                <FiMessageCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">FinPilot AI</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Your personal finance copilot</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm text-slate-700 dark:bg-emerald-950/60 dark:text-slate-200">
              <p className="font-medium">You:</p>
              <p className="mt-1">How can I reduce my monthly spending?</p>
            </div>

            <div className="mt-3 rounded-2xl bg-slate-900 p-4 text-sm text-slate-100">
              <p className="font-medium text-emerald-400">FinPilot:</p>
              <p className="mt-1">
                You&apos;re overspending on dining out. Cutting back by 20% could save around {formatInrCurrency(180)} this month.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AIPreview;
