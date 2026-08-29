import { motion } from 'motion/react';

const stories = [
  { name: "ALEX R.", quote: "This program completely changed my physique and confidence.", stat: "12kg Lost" },
  { name: "JORDAN P.", quote: "Achieved my dream body and sustainable habits in just 6 months.", stat: "15% Body Fat" },
  { name: "LIAM S.", quote: "The personalized coaching and nutrition plan were game changers for my health.", stat: "20kg Lost & 18% Body Fat" }
];

export default function SuccessStories() {
  return (
    <section id="stories" className="py-24 container mx-auto px-6">
      <h2 className="text-6xl md:text-8xl font-bold text-center mb-16 opacity-10 uppercase italic">Client Success Stories</h2>
      <div className="grid md:grid-cols-3 gap-8">
        {stories.map((s, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -10 }}
            className="glass-card p-10 relative group"
          >
            <h3 className="text-2xl font-bold mb-6">{s.name}</h3>
            <p className="font-serif text-xl italic text-white/80 mb-8">“{s.quote}”</p>
            <div className="inline-block px-3 py-1 bg-white/10 rounded-lg text-xs font-medium">
              {s.stat}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}