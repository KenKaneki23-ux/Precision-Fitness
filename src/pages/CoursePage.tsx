import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  BookOpen,
  CalendarRange,
  Dumbbell,
  Users,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  courseCover,
  enrollInCourse,
  formatPrice,
  getCourseBySlug,
  hasActiveEnrollment,
  type Course,
} from '../lib/api';
import { Loader } from '../components/Loader';

export default function CoursePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    getCourseBySlug(slug)
      .then((c) => {
        setCourse(c);
        if (c && user) return hasActiveEnrollment(c.id);
        return false;
      })
      .then(setEnrolled)
      .catch(() => setError('Unable to load this program.'))
      .finally(() => {
        setLoading(false);
        setChecking(false);
      });
  }, [slug, user]);

  const handleEnroll = async () => {
    if (!course || !user) return;
    setBusy(true);
    setError(null);
    try {
      await enrollInCourse(course);
      setEnrolled(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Enrollment failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;

  if (!course) {
    return (
      <section className="min-h-screen flex flex-col items-center justify-center gap-4 container mx-auto px-6">
        <p className="text-white/60">{error ?? 'Program not found.'}</p>
        <Link to="/" className="btn-outline flex items-center gap-2">
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </section>
    );
  }

  const details = [
    { icon: BookOpen, label: 'Syllabus', value: course.syllabus },
    { icon: CalendarRange, label: 'Schedule', value: course.schedule },
    { icon: Dumbbell, label: 'Equipment', value: course.equipment },
    { icon: Users, label: 'Who It Is For', value: course.audience },
  ];

  return (
    <div className="min-h-screen pt-20">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img
            src={courseCover(course)}
            alt={course.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-[#050505]/40" />
        </div>
        <div className="relative container mx-auto px-6 py-24">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white mb-8"
            >
              <ArrowLeft size={16} /> All Programs
            </Link>
            <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs uppercase tracking-[0.2em] text-white/60 mb-4">
              {course.category}
            </span>
            <h1 className="font-serif text-5xl md:text-7xl mb-4">{course.title}</h1>
            <p className="text-white/60 text-lg max-w-xl mb-8">{course.description}</p>
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-serif text-3xl">{formatPrice(course.price_cents)}</span>
              {enrolled ? (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="btn-primary flex items-center gap-2"
                >
                  <Check size={16} /> Enrolled — Go to Dashboard
                </button>
              ) : user ? (
                <button
                  onClick={handleEnroll}
                  disabled={busy || checking}
                  className="btn-primary disabled:opacity-50"
                >
                  {busy ? 'Processing…' : `Enroll Now — ${formatPrice(course.price_cents)} (Mock)`}
                </button>
              ) : (
                <Link
                  to="/login"
                  state={{ from: { pathname: `/courses/${course.slug}` } }}
                  className="btn-primary"
                >
                  Sign in to Enroll
                </Link>
              )}
            </div>
            {error && <p className="mt-4 text-red-400 text-sm">{error}</p>}
          </motion.div>
        </div>
      </div>

      <section className="container mx-auto px-6 pb-24">
        <h2 className="font-serif text-3xl md:text-4xl mb-8">Program Details</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {details.map(({ icon: Icon, label, value }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <Icon size={20} className="text-white/60" />
                <h3 className="font-medium">{label}</h3>
              </div>
              <p className="text-white/40 text-sm leading-relaxed">{value}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}