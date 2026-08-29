import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, BookOpen, Check, ExternalLink, Play, Utensils, Video } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  courseCover,
  getCourseById,
  getCourseContent,
  getMyProgress,
  hasActiveEnrollment,
  notesDocumentUrl,
  resolveContentUrl,
  setContentCompleted,
  type Course,
  type CourseContent,
} from '../lib/api';
import { Loader } from '../components/Loader';

type Tab = 'videos' | 'diet' | 'files';

interface Player {
  content: CourseContent;
  url: string;
}

const menuItems: { id: Tab; icon: typeof Video; label: string }[] = [
  { id: 'videos', icon: Video, label: 'Videos' },
  { id: 'diet', icon: Utensils, label: 'Diet Plans' },
  { id: 'files', icon: BookOpen, label: 'Program Files' },
];

export default function CourseContentPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [content, setContent] = useState<CourseContent[]>([]);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [tab, setTab] = useState<Tab>('videos');
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;

    (async () => {
      try {
        const c = await getCourseById(courseId);
        if (cancelled) return;
        if (!c || !user) {
          setCourse(null);
          return;
        }
        const enrolled = await hasActiveEnrollment(c.id);
        if (cancelled) return;
        if (!enrolled) {
          setCourse(null);
          return;
        }
        const [items, progress] = await Promise.all([getCourseContent([c.id]), getMyProgress()]);
        if (cancelled) return;
        setCourse(c);
        setContent(items);
        setCompleted(progress);
      } catch (e) {
        if (!cancelled) setCourse(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [courseId, user]);

  const videos = useMemo(() => content.filter((c) => c.content_type === 'video'), [content]);
  const diets = useMemo(() => content.filter((c) => c.content_type === 'diet'), [content]);
  const files = useMemo(() => content.filter((c) => c.content_type === 'pdf'), [content]);

  const percent =
    content.length === 0
      ? 0
      : Math.round((content.filter((c) => completed.has(c.id)).length / content.length) * 100);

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

  const openPlayer = async (contentItem: CourseContent) => {
    try {
      const url = await resolveContentUrl(contentItem);
      setPlayer({ content: contentItem, url });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load this video.');
    }
  };

  if (loading) return <Loader />;
  if (!course) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-black">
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
        <div className="relative container mx-auto px-6 py-16">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white mb-8"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs uppercase tracking-[0.2em] text-white/60 mb-4">
            {course.category}
          </span>
          <h1 className="font-serif text-4xl md:text-6xl mb-3">{course.title}</h1>
          <p className="text-white/60 max-w-xl mb-6">{course.description}</p>
          <div>
            <div className="h-1.5 w-64 bg-white/10 rounded-full mb-2">
              <div className="h-full bg-white rounded-full transition-all duration-700" style={{ width: `${percent}%` }} />
            </div>
            <p className="text-xs text-white/40">{percent}% Complete</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 pb-24">
        <div className="flex flex-wrap gap-2 mb-10">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                tab === item.id ? 'bg-white text-black' : 'bg-white/5 text-white/60 hover:text-white'
              }`}
            >
              <item.icon size={14} />
              {item.label}
            </button>
          ))}
        </div>

        {error && <p className="mb-8 text-red-400 text-sm glass-card p-4">{error}</p>}

        {tab === 'videos' && (
          <div>
            {videos.length === 0 ? (
              <div className="glass-card p-10 text-center text-white/40">
                No videos published for this program yet.
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {videos.map((v) => (
                  <div key={v.id} className="relative aspect-video rounded-xl overflow-hidden group cursor-pointer border border-white/10">
                    <img
                      src={courseCover(course)}
                      alt={v.title}
                      className="w-full h-full object-cover opacity-60 group-hover:opacity-75 transition-opacity"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Play size={16} fill="white" />
                      </div>
                    </div>
                    <div className="absolute top-2 right-3 text-[10px] uppercase font-bold tracking-widest bg-black/50 rounded px-2 py-0.5">
                      {v.duration_seconds ? `${Math.round(v.duration_seconds / 60)} min` : ''}
                    </div>
                    <div className="absolute bottom-2 left-3 right-3 text-[10px] uppercase font-bold tracking-widest">
                      {v.title}
                    </div>
                    <button
                      onClick={() => openPlayer(v)}
                      className="absolute inset-0"
                      aria-label={`Play ${v.title}`}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'diet' && (
          <div>
            {diets.length === 0 ? (
              <div className="glass-card p-10 text-center text-white/40">
                No diet plans published for this program yet.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {diets.map((d) => (
                  <div key={d.id} className="glass-card p-8">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <h4 className="text-xl font-medium">{d.title}</h4>
                      {completed.has(d.id) && <Check size={18} className="text-white/60 shrink-0" />}
                    </div>
                    {d.notes && (
                      <div className="text-sm text-white/40 whitespace-pre-line leading-relaxed mb-6 line-clamp-6">
                        {d.notes}
                      </div>
                    )}
                    <div className="flex gap-3">
                      <button
                        onClick={() => toggleProgress(d.id)}
                        className={`btn-outline flex-1 py-2 text-sm ${completed.has(d.id) ? 'border-white/40' : ''}`}
                      >
                        {completed.has(d.id) ? 'Completed' : 'Mark Complete'}
                      </button>
                      <a
                        href={d.external_url ?? notesDocumentUrl(d.title, d.notes ?? '')}
                        target={d.external_url ? '_blank' : undefined}
                        rel="noreferrer"
                        className="btn-outline flex-1 py-2 text-sm flex items-center justify-center gap-2"
                      >
                        Open <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'files' && (
          <div>
            {files.length === 0 ? (
              <div className="glass-card p-10 text-center text-white/40">
                No program files published for this course yet.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {files.map((item) => (
                  <div key={item.id} className="glass-card p-5 flex items-center gap-4">
                    <BookOpen size={20} className="text-white/60 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.title}</p>
                      <p className="text-xs text-white/40 truncate">{course.title}</p>
                    </div>
                    <a
                      href={item.external_url ?? '#'}
                      target={item.external_url ? '_blank' : undefined}
                      rel="noreferrer"
                      className="btn-outline py-1.5 px-3 text-xs flex items-center gap-2"
                    >
                      Open <ExternalLink size={12} />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {player && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setPlayer(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <h3 className="font-serif text-2xl truncate">{player.content.title}</h3>
                <button
                  onClick={() => toggleProgress(player.content.id)}
                  className={`btn-outline py-2 px-4 text-sm shrink-0 ${completed.has(player.content.id) ? 'border-white/40' : ''}`}
                >
                  {completed.has(player.content.id) ? 'Completed' : 'Mark Complete'}
                </button>
              </div>
              <video key={player.url} src={player.url} controls autoPlay className="w-full aspect-video bg-black rounded-xl" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}