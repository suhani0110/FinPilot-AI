import { Link } from "react-router-dom";
function CTA() {
  return (
    <section
    id="get-started" className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-6xl rounded-[2rem] bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 px-6 py-16 text-center shadow-2xl shadow-emerald-200/70 dark:shadow-emerald-950/50 sm:px-10 lg:px-16 lg:py-20">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Ready to Take Control of Your Finances?
        </h2>
        <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-emerald-50 sm:text-xl">
          Join thousands of users who are already using AI to save smarter, spend better, and achieve their financial goals.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/signup"
            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-emerald-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-50"
          >
            Get Started
          </Link>
          <Link
            to="/dashboard"
            className="rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:bg-white/20"
          >
            Explore Dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}

export default CTA;