import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { scrollToId } from '../lib/scroll';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-black">
      <div className="container mx-auto px-6 grid md:grid-cols-2 items-center gap-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="font-serif text-6xl md:text-8xl leading-[1.1] mb-6">
            Transform Your <br />
            <span className="italic">Body With</span> <br />
            Precision
          </h1>
          <p className="text-white/60 text-lg max-w-md mb-8">
            Personalized fitness programs designed for real results. Start your journey today with our expert coaching.
          </p>
          <button onClick={() => scrollToId('bmi')} className="btn-outline group flex items-center gap-2 border-white/40 hover:border-white">
            Start Your Journey
            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5 }}
          className="absolute md:relative inset-0 md:inset-auto md:h-screen flex justify-end items-end opacity-50 md:opacity-100"
        >
          <img
            src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=2070&auto=format&fit=crop"
            alt="Fitness Transformation"
            className="w-full h-full object-cover md:object-contain object-bottom grayscale contrast-125"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
        </motion.div>
      </div>
    </section>
  );
}