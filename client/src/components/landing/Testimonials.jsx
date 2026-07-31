import { FiStar } from 'react-icons/fi';

const testimonials = [
  {
    name: 'Sarah Johnson',
    profession: 'Marketing Manager',
    initials: 'SJ',
    review:
      'FinPilot AI completely changed the way I manage my expenses.',
  },
  {
    name: 'Rahul Sharma',
    profession: 'Software Engineer',
    initials: 'RS',
    review:
      'The AI insights helped me save more than ₹10,000 in just three months.',
  },
  {
    name: 'Emily Brown',
    profession: 'Freelancer',
    initials: 'EB',
    review:
      'The dashboard is beautiful and extremely easy to use.',
  },
];

function Testimonials() {
  return (
    <section id="testimonials" className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            What Our Users Say
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Thousands of users trust FinPilot AI to manage their finances.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.name}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-lg font-semibold text-white">
                  {testimonial.initials}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{testimonial.name}</h3>
                  <p className="text-sm text-slate-500">{testimonial.profession}</p>
                </div>
              </div>

              <div className="mt-5 flex gap-1 text-emerald-500">
                {Array.from({ length: 5 }).map((_, index) => (
                  <FiStar key={index} className="h-5 w-5" />
                ))}
              </div>

              <p className="mt-4 text-sm leading-7 text-slate-600">“{testimonial.review}”</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;