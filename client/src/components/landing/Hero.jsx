function Hero() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
            AI-powered personal finance
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Take Control of Your Money with <span className="text-emerald-600">AI</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-600 sm:text-xl">
            Track expenses, manage budgets, receive AI insights, and make smarter financial decisions.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#get-started"
              className="rounded-full bg-emerald-500 px-6 py-3 text-center text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-emerald-600"
            >
              Get Started
            </a>
            <a
              href="#demo"
              className="rounded-full border border-slate-300 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-700 shadow-sm transition duration-200 hover:border-emerald-400 hover:text-emerald-600"
            >
              Watch Demo
            </a>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 -translate-y-4 rounded-[2rem] bg-emerald-100/70 blur-3xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-200/70 sm:p-6">
            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Overview</p>
                  <h2 className="text-xl font-semibold text-slate-900">Your Finance Snapshot</h2>
                </div>
                <div className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
                  +12.4%
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-5 text-white shadow-lg">
                  <p className="text-sm text-emerald-100">Total Balance</p>
                  <p className="mt-3 text-3xl font-semibold">$24,580</p>
                  <p className="mt-2 text-sm text-emerald-100">Projected growth this month</p>
                </div>

                <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">Monthly Expenses</p>
                    <span className="rounded-full bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-600">
                      8% up
                    </span>
                  </div>
                  <p className="mt-4 text-2xl font-semibold text-slate-900">$3,240</p>
                  <div className="mt-4 h-2 rounded-full bg-slate-100">
                    <div className="h-2 w-3/4 rounded-full bg-emerald-500" />
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white">
                    AI
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">AI Insight</p>
                    <p className="mt-1 text-sm text-slate-600">
                      You’re spending 15% less on subscriptions this month. Keep this pace to reach your savings goal.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;