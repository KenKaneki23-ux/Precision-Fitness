import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, ArrowRight, LogOut, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  courseCover,
  formatPrice,
  getCourseContent,
  getMyEnrollments,
  getMyProgress,
  setContentCompleted,
  type CourseContent,
  type EnrollmentWithCourse,
} from '../lib/api';

type Tab = 'courses' | 'progress';

const menuItems: { id: Tab; icon: typeof LayoutDashboard; label: string }[] = [
  { id: 'courses', icon: LayoutDashboard, label: 'My Courses' },
  { id: 'progress', icon: TrendingUp, label: 'Progress Tracking' },
];

const RING = 2 * Math.PI * 42;

function ProgressRing({ percent }: { percent: number }) {
  return (
    <div className="relative w-12 h-12">
      <svg viewBox="0 0 100 100" className="w-12 h-12 -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="white"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={RING}
          strokeDashoffset={RING * (1 - percent / 100)}
          className="transition-all duration-700"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold">
        {percent}%
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const { user, signOut, isAdmin } = useAuth();
  const [tab, setTab] = useState<Tab>('courses');
  const [enrollments, setEnrollments] = useState<EnrollmentWithCourse[]>([]);
  const [content, setContent] = useState<CourseContent[]>([]);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const courses = useMemo(
    () => enrollments.filter((e) => e.status === 'active' && e.course).map((e) => e.course as NonNullable<typeof e.course>),
    [enrollments],
  );

  useEffect(() => {
    getMyEnrollments()
      .then((rows) => {
        setEnrollments(rows);
        return rows;
      })
      .then((rows) =>
        getCourseContent(rows.filter((e) => e.status === 'active' && e.course).map((e) => e.course!.id)),
      )
      .then(setContent)
      .then(() => getMyProgress())
      .then(setCompleted)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load your dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  const toggleProgress = useCallback(
    async (contentId: string) => {
      const next = new Set(completed);
      if (next.has(contentId)) next.delete(contentId);
      else next.add(contentId);
      setCompleted(next);
      try {
        await setContentCompleted(contentId, next.has(contentId));
      } catch {
        setCompleted(completed);
      }
    },
    [completed],
  );

  const coursePercent = useCallback(
    (courseId: string) => {
      const items = content.filter((c) => c.course_id === courseId);
      if (items.length === 0) return 0;
      return Math.round((items.filter((c) => completed.has(c.id)).length / items.length) * 100);
    },
    [content, completed],
  );

  const overallPercent =
    content.length === 0
      ? 0
      : Math.round(([...completed].filter((id) => content.some((c) => c.id === id)).length / content.length) * 100);

  const checklist = (items: CourseContent[]) => (
    <div className="space-y-3">
      {items.map((item) => {
        const done = completed.has(item.id);
        return (
          <div
            key={item.id}
            className={`glass-card p-4 flex items-center gap-4 ${done ? 'border-white/20 opacity-60' : ''}`}
          >
            <button
              onClick={() => toggleProgress(item.id)}
              aria-label="Toggle complete"
              className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                done ? 'bg-white border-white text-black' : 'border-white/30 hover:border-white'
              }`}
            >
              {done && <Check size={14} />}
            </button>
            <div className="flex-1 min-w-0">
              <p className={`font-medium truncate ${done ? 'line-through' : ''}`}>{item.title}</p>
              {item.content_type === 'video' && item.duration_seconds && (
                <p className="text-xs text-white/40">{Math.round(item.duration_seconds / 60)} min</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  const displayName = user?.email?.split('@')[0] ?? 'there';

  if (isAdmin) return <Navigate to="/admin" replace />;

  return (
    <div className="min-h-screen bg-black md:h-screen flex overflow-hidden">
      <aside className="w-20 md:w-64 border-r border-white/10 p-6 flex flex-col gap-12">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <div className="w-4 h-4 bg-black rounded-sm rotate-45" />
          </div>
          <span className="hidden md:block font-serif font-bold">PRECISION</span>
        </div>
        <div className="flex flex-col gap-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-4 p-3 rounded-xl transition-colors ${tab === item.id ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            >
              <item.icon size={20} />
              <span className="hidden md:block text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-auto flex flex-col gap-1">
          <Link to="/" className="p-3 text-white/40 hover:text-white text-sm flex items-center gap-2 rounded-xl hover:bg-white/5">
            <ArrowRight size={16} className="rotate-180" />
            <span className="hidden md:block">Back to Site</span>
          </Link>
          <button onClick={() => signOut()} className="p-3 text-white/40 hover:text-white text-sm flex items-center gap-2 rounded-xl hover:bg-white/5">
            <LogOut size={16} />
            <span className="hidden md:block">Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        <header className="mb-12">
          <h2 className="font-serif text-4xl mb-4">Welcome back, {displayName}</h2>
          {loading ? (
            <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin" />
          ) : (
            <div className="flex items-center gap-4">
              <ProgressRing percent={overallPercent} />
              <div>
                <p className="text-xl font-medium">{overallPercent}% Overall Progress</p>
                <p className="text-xs text-white/40 uppercase tracking-widest">Consistency is key</p>
              </div>
            </div>
          )}
        </header>

        {error && !loading && (
          <p className="mb-8 text-red-400 text-sm glass-card p-4">{error}</p>
        )}

        {tab === 'courses' && (
          <>
            <section className="mb-12">
              <h3 className="text-lg font-medium mb-6">My Courses</h3>
              {courses.length === 0 ? (
                <div className="glass-card p-10 text-center">
                  <h4 className="font-serif text-2xl mb-2">No enrollments yet</h4>
                  <p className="text-white/40 mb-6">Enroll in a program to unlock your course content.</p>
                  <Link to="/" className="btn-primary">
                    Browse Programs
                  </Link>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {courses.map((course) => {
                    const percent = coursePercent(course.id);
                    return (
                      <div key={course.id} className="glass-card overflow-hidden group border-white/5">
                        <div className="h-40 overflow-hidden">
                          <img
                            src={courseCover(course)}
                            alt={course.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="p-6">
                          <h4 className="text-xl font-medium mb-1">{course.title}</h4>
                          <p className="text-xs text-white/40 mb-4">{formatPrice(course.price_cents)} · Personal coaching</p>
                          <div className="h-1.5 w-full bg-white/10 rounded-full mb-2">
                            <div className="h-full bg-white rounded-full transition-all duration-700" style={{ width: `${percent}%` }} />
                          </div>
                          <p className="text-xs text-white/40 mb-6">{percent}% Complete</p>
                          <Link
                            to={`/dashboard/courses/${course.id}`}
                            className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 text-sm"
                          >
                            Open Course <ArrowRight size={16} />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {tab === 'progress' && (
          <div className="grid md:grid-cols-2 gap-6">
            {courses.map((course) => {
              const items = content.filter((c) => c.course_id === course.id);
              if (items.length === 0) return null;
              return (
                <div key={course.id} className="glass-card p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-xl font-medium">{course.title}</h4>
                    <span className="text-sm text-white/60">
                      {items.filter((c) => completed.has(c.id)).length}/{items.length}
                    </span>
                  </div>
                  {checklist(items)}
                </div>
              );
            })}
            {courses.length > 0 && content.length === 0 && (
              <div className="glass-card p-10 text-center text-white/40 md:col-span-2">
                Content is being prepared for your programs.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}