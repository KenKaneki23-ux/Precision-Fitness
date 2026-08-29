import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Tag } from 'lucide-react';
import { courseCover, formatPrice, getPublishedCourses, type Course } from '../lib/api';

type CourseCard = Pick<Course, 'slug' | 'title' | 'description' | 'price_cents' | 'category' | 'cover_image_path'>;

const FALLBACK: CourseCard[] = [
  {
    slug: 'fat-loss-program',
    title: 'Fat Loss Program',
    price_cents: 29900,
    description: 'Accelerated metabolic conditioning for effective weight management.',
    category: 'fat-loss',
    cover_image_path: null,
  },
  {
    slug: 'muscle-gain-program',
    title: 'Muscle Gain Program',
    price_cents: 34900,
    description: 'Hypertrophy-focused strength training for maximum muscle growth.',
    category: 'muscle-gain',
    cover_image_path: null,
  },
  {
    slug: 'lean-body-program',
    title: 'Lean Body Program',
    price_cents: 39900,
    description: 'Precision toning and athletic performance for a sculpted physique.',
    category: 'lean-body',
    cover_image_path: null,
  },
];

export default function Programs() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<CourseCard[]>(FALLBACK);

  useEffect(() => {
    getPublishedCourses()
      .then(setCourses)
      .catch(() => setCourses(FALLBACK));
  }, []);

  return (
    <section id="programs" className="py-24 container mx-auto px-6">
      <div className="text-center mb-16">
        <h2 className="font-serif text-4xl md:text-5xl mb-4">Premium Fitness Programs</h2>
        <p className="text-white/40">Transform your physique with our exclusive coaching experiences</p>
      </div>
      <div className="grid md:grid-cols-3 gap-8">
        {courses.map((p, i) => (
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card group overflow-hidden"
          >
            <div className="relative aspect-square overflow-hidden">
              <img src={courseCover(p)} alt={p.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
              <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-xs flex items-center gap-2">
                <Tag size={12} className="text-white/60" />
                {formatPrice(p.price_cents)}
              </div>
            </div>
            <div className="p-8 text-center">
              <h3 className="font-serif text-2xl mb-3">{p.title}</h3>
              <p className="text-white/40 text-sm mb-6">{p.description}</p>
              <button
                onClick={() => navigate(`/courses/${p.slug}`)}
                className="btn-outline w-full text-sm py-2 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]"
              >
                View Program
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}