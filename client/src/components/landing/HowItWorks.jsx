const steps = [
  {
    number: '1',
    title: 'Connect Your Finances',
    description: 'Add your income and expenses securely.',
  },
  {
    number: '2',
    title: 'Let AI Analyze',
    description: 'Our AI studies your spending habits and detects savings opportunities.',
  },
  {
    number: '3',
    title: 'Grow Your Savings',
    description: 'Receive smart recommendations and achieve your financial goals.',
  },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            How FinPilot AI Works
          </h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            Manage your finances in just three simple steps.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="group rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/30"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-xl font-semibold text-white shadow-md transition duration-300 group-hover:scale-105">
                {step.number}
              </div>
              <h3 className="mt-6 text-xl font-semibold text-slate-900 dark:text-slate-100">{step.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;