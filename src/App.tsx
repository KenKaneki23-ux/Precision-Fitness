import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  ChevronRight, 
  Play, 
  LayoutDashboard, 
  TrendingUp, 
  Utensils, 
  Video,
  Tag,
  ArrowRight
} from 'lucide-react';

// --- Components ---

const Navbar = ({ onDashboardToggle }: { onDashboardToggle: () => void }) => (
  <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-black/50 backdrop-blur-lg border-b border-white/5">
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
        <div className="w-4 h-4 bg-black rounded-sm rotate-45" />
      </div>
      <span className="font-serif text-xl font-bold tracking-tight">PRECISION</span>
    </div>
    <div className="hidden md:flex items-center gap-8 text-[10px] uppercase tracking-[0.2em] font-medium text-white/60">
      <a href="#" className="hover:text-white transition-colors">Programs</a>
      <a href="#" className="hover:text-white transition-colors">Trainers</a>
      <a href="#" className="hover:text-white transition-colors">About</a>
      <a href="#" className="hover:text-white transition-colors">Contact</a>
    </div>
    <button 
      onClick={onDashboardToggle}
      className="p-2 hover:bg-white/10 rounded-full transition-colors"
    >
      <User size={20} />
    </button>
  </nav>
);

const Hero = () => (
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
        <button className="btn-outline group flex items-center gap-2 border-white/40 hover:border-white">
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

const BMICalculator = () => {
  const [height, setHeight] = useState('180');
  const [weight, setWeight] = useState('80');
  const [bmi, setBmi] = useState<number | null>(24.5);

  const calculate = () => {
    const h = parseFloat(height) / 100;
    const w = parseFloat(weight);
    if (h > 0 && w > 0) {
      setBmi(parseFloat((w / (h * h)).toFixed(1)));
    }
  };

  const getStatus = (val: number) => {
    if (val < 18.5) return 'Underweight';
    if (val < 25) return 'Healthy Weight';
    if (val < 30) return 'Overweight';
    return 'Obese';
  };

  return (
    <section className="py-24 container mx-auto px-6">
      <div className="glass-card overflow-hidden grid md:grid-cols-2">
        <div className="p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/10">
          <h2 className="text-3xl font-medium mb-8">Premium BMI Calculator</h2>
          <div className="space-y-6">
            <div>
              <label className="block text-sm text-white/40 mb-2">Height (cm)</label>
              <input 
                type="number" 
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="input-field" 
                placeholder="180" 
              />
            </div>
            <div>
              <label className="block text-sm text-white/40 mb-2">Weight (kg)</label>
              <input 
                type="number" 
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="input-field" 
                placeholder="80" 
              />
            </div>
            <button onClick={calculate} className="btn-primary w-full shadow-[0_0_20px_rgba(255,255,255,0.1)]">
              Calculate BMI
            </button>
          </div>
        </div>
        <div className="p-8 md:p-12 flex flex-col items-center justify-center text-center bg-white/[0.02] backdrop-blur-sm">
          {bmi && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              key={bmi}
            >
              <h3 className="font-serif text-4xl md:text-5xl mb-4">
                Your BMI: {bmi} <br />
                <span className="italic">({getStatus(bmi)})</span>
              </h3>
              <p className="text-white/40 max-w-xs mx-auto">
                Recommended: Performance & Strength Program tailored to your profile.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};

const Programs = () => {
  const programs = [
    {
      title: "Fat Loss Program",
      price: "$299",
      desc: "Accelerated metabolic conditioning for effective weight management.",
      img: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=2070&auto=format&fit=crop"
    },
    {
      title: "Muscle Gain Program",
      price: "$349",
      desc: "Hypertrophy-focused strength training for maximum muscle growth.",
      img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop"
    },
    {
      title: "Lean Body Program",
      price: "$399",
      desc: "Precision toning and athletic performance for a sculpted physique.",
      img: "https://images.unsplash.com/photo-1518611012118-2969c6360227?q=80&w=2070&auto=format&fit=crop"
    }
  ];

  return (
    <section className="py-24 container mx-auto px-6">
      <div className="text-center mb-16">
        <h2 className="font-serif text-4xl md:text-5xl mb-4">Premium Fitness Programs</h2>
        <p className="text-white/40">Transform your physique with our exclusive coaching experiences</p>
      </div>
      <div className="grid md:grid-cols-3 gap-8">
        {programs.map((p, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card group overflow-hidden"
          >
            <div className="relative aspect-square overflow-hidden">
              <img src={p.img} alt={p.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
              <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-xs flex items-center gap-2">
                <Tag size={12} className="text-white/60" />
                {p.price}
              </div>
            </div>
            <div className="p-8 text-center">
              <h3 className="font-serif text-2xl mb-3">{p.title}</h3>
              <p className="text-white/40 text-sm mb-6">{p.desc}</p>
              <button className="btn-outline w-full text-sm py-2 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                View Program
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const TransformationGallery = () => {
  const clients = [
    { name: "A. CHEN", duration: "12 WEEKS", type: "TRANSFORMATION", img: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=2070&auto=format&fit=crop" },
    { name: "M. DAVIS", duration: "16 WEEKS", type: "BODY RECOMPOSITION", img: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=2070&auto=format&fit=crop" },
    { name: "K. PATEL", duration: "16 WEEKS", type: "BODY RECOMPOSITION", img: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=2070&auto=format&fit=crop" }
  ];

  return (
    <section className="py-24 bg-white/[0.02]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl uppercase tracking-wider mb-4">Transformation Showcase Gallery</h2>
          <p className="text-white/40 uppercase text-xs tracking-[0.3em]">Celebrating extraordinary results. Your journey starts here.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {clients.map((c, i) => (
            <div key={i} className="text-center">
              <div className="relative aspect-[4/3] mb-6 rounded-2xl overflow-hidden glass-card">
                <div className="absolute inset-0 grid grid-cols-2">
                  <div className="relative border-r border-white/10">
                    <img src={c.img} alt="Before" className="w-full h-full object-cover grayscale opacity-50" referrerPolicy="no-referrer" />
                    <span className="absolute top-2 left-2 text-[10px] uppercase tracking-widest text-white/40">Before</span>
                  </div>
                  <div className="relative">
                    <img src={c.img} alt="After" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <span className="absolute top-2 right-2 text-[10px] uppercase tracking-widest text-white/40">After</span>
                  </div>
                </div>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-black/80 backdrop-blur-md rounded-full text-[10px] uppercase tracking-widest">
                  {c.name}
                </div>
              </div>
              <h3 className="font-serif text-xl leading-tight">
                {c.duration} <br />
                {c.type}
              </h3>
            </div>
          ))}
        </div>
        <div className="mt-16 text-center">
          <button className="btn-outline text-xs uppercase tracking-widest px-12">View More Stories</button>
        </div>
      </div>
    </section>
  );
};

const SuccessStories = () => {
  const stories = [
    { name: "ALEX R.", quote: "This program completely changed my physique and confidence.", stat: "12kg Lost" },
    { name: "JORDAN P.", quote: "Achieved my dream body and sustainable habits in just 6 months.", stat: "15% Body Fat" },
    { name: "LIAM S.", quote: "The personalized coaching and nutrition plan were game changers for my health.", stat: "20kg Lost & 18% Body Fat" }
  ];

  return (
    <section className="py-24 container mx-auto px-6">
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
};

const Dashboard = ({ onClose }: { onClose: () => void }) => {
  const menuItems = [
    { icon: LayoutDashboard, label: 'My Courses', active: true },
    { icon: TrendingUp, label: 'Progress Tracking' },
    { icon: Utensils, label: 'Diet Plans' },
    { icon: Video, label: 'Video Library' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center p-4 md:p-12"
    >
      <div className="w-full max-w-6xl h-full glass-card flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-20 md:w-64 border-r border-white/10 p-6 flex flex-col gap-12">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 bg-white rounded-full" />
            <span className="hidden md:block font-bold">Logo</span>
          </div>
          <div className="flex flex-col gap-2">
            {menuItems.map((item, i) => (
              <button 
                key={i}
                className={`flex items-center gap-4 p-3 rounded-xl transition-colors ${item.active ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
              >
                <item.icon size={20} />
                <span className="hidden md:block text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </div>
          <button 
            onClick={onClose}
            className="mt-auto p-3 text-white/40 hover:text-white text-sm flex items-center gap-2"
          >
            <ArrowRight size={16} className="rotate-180" />
            <span className="hidden md:block">Back to Site</span>
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8 md:p-12 overflow-y-auto">
          <header className="mb-12">
            <h2 className="font-serif text-4xl mb-4">Welcome back, Alex</h2>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin" />
              <div>
                <p className="text-xl font-medium">75% Overall Progress</p>
                <p className="text-xs text-white/40 uppercase tracking-widest">Consistency is key</p>
              </div>
            </div>
          </header>

          <section className="mb-12">
            <h3 className="text-lg font-medium mb-6">My Courses</h3>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                { title: 'Muscle Gain Mastery', progress: 75, img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop' },
                { title: 'Fitacte Gain Mastery', progress: 75, img: 'https://images.unsplash.com/photo-1518611012118-2969c6360227?q=80&w=2070&auto=format&fit=crop' }
              ].map((course, i) => (
                <div key={i} className="glass-card overflow-hidden group border-white/5">
                  <div className="h-40 overflow-hidden">
                    <img src={course.img} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                  </div>
                  <div className="p-6">
                    <h4 className="text-xl font-medium mb-4">{course.title}</h4>
                    <div className="h-1.5 w-full bg-white/10 rounded-full mb-2">
                      <div className="h-full bg-white rounded-full" style={{ width: `${course.progress}%` }} />
                    </div>
                    <p className="text-xs text-white/40 mb-6">{course.progress}% Complete</p>
                    <button className="btn-outline w-full py-2 text-sm">Continue</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-lg font-medium mb-6">Quick Access</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { title: 'Core Workout', img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=2070&auto=format&fit=crop' },
                { title: 'Leg Day Finisher', img: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=2070&auto=format&fit=crop' },
                { title: 'HIIT Cardio', img: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=2070&auto=format&fit=crop' }
              ].map((v, i) => (
                <div key={i} className="relative aspect-video rounded-xl overflow-hidden group cursor-pointer">
                  <img src={v.img} alt={v.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play size={16} fill="white" />
                    </div>
                  </div>
                  <div className="absolute bottom-2 left-3 text-[10px] uppercase font-bold tracking-widest">{v.title}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
};

const FooterCTA = () => (
  <section className="py-32 bg-white/[0.02] text-center">
    <div className="container mx-auto px-6">
      <h2 className="font-serif text-5xl md:text-7xl mb-6">Start Your <br /> Transformation Today</h2>
      <p className="text-white/40 mb-12">Get a plan tailored to your body.</p>
      <button className="btn-outline px-12 py-4 shadow-[0_0_30px_rgba(255,255,255,0.1)]">
        Get Started
      </button>
    </div>
  </section>
);

// --- Main App ---

export default function App() {
  const [showDashboard, setShowDashboard] = useState(false);

  return (
    <div className="min-h-screen selection:bg-white selection:text-black">
      <Navbar onDashboardToggle={() => setShowDashboard(true)} />
      
      <main>
        <Hero />
        <BMICalculator />
        <Programs />
        <TransformationGallery />
        <SuccessStories />
        <FooterCTA />
      </main>

      <footer className="py-12 border-t border-white/5 text-center text-[10px] uppercase tracking-[0.4em] text-white/20">
        &copy; 2026 Precision Fitness. All Rights Reserved.
      </footer>

      <AnimatePresence>
        {showDashboard && <Dashboard onClose={() => setShowDashboard(false)} />}
      </AnimatePresence>
    </div>
  );
}
