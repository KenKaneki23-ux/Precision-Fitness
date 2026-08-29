import { scrollToId } from '../lib/scroll';

export default function FooterCTA() {
  return (
    <section id="get-started" className="py-32 bg-white/[0.02] text-center">
      <div className="container mx-auto px-6">
        <h2 className="font-serif text-5xl md:text-7xl mb-6">Start Your <br /> Transformation Today</h2>
        <p className="text-white/40 mb-12">Get a plan tailored to your body.</p>
        <button onClick={() => scrollToId('programs')} className="btn-outline px-12 py-4 shadow-[0_0_30px_rgba(255,255,255,0.1)]">
          Get Started
        </button>
      </div>
    </section>
  );
}