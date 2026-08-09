import Navbar from '../../components/layout/Navbar';
import Hero from '../../components/landing/Hero';
import Features from '../../components/landing/Features';
import HowItWorks from '../../components/landing/HowItWorks';
import AIPreview from '../../components/landing/AIPreview';
import Testimonials from '../../components/landing/Testimonials';
import CTA from '../../components/landing/CTA';
import Footer from '../../components/landing/Footer';

function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <AIPreview />
        <Testimonials />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

export default LandingPage;
