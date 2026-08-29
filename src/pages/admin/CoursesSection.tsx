import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Pencil, Trash2, ImagePlus, X, FileText, Utensils, Video, Link2 } from 'lucide-react';
import {
  CONTENT_BUCKET,
  COURSE_COVER_BUCKET,
  adminContentUploadPath,
  adminDeleteContent,
  adminDeleteCourse,
  adminListContent,
  adminListCourses,
  adminSaveContent,
  adminSaveCourse,
  adminUploadCover,
  adminUploadStorage,
  formatPrice,
  type Course,
  type CourseContent,
} from '../../lib/api';

const CATEGORIES = ['fat-loss', 'muscle-gain', 'lean-body', 'performance-strength'];
const CONTENT_TYPES: { value: string; label: string; icon: typeof FileText }[] = [
  { value: 'pdf', label: 'PDF Guide', icon: FileText },
  { value: 'diet', label: 'Diet Plan', icon: Utensils },
  { value: 'video', label: 'Video', icon: Video },
];

const storageBase = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/${COURSE_COVER_BUCKET}`;

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center p-4 md:p-8 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl glass-card p-8 my-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-serif text-2xl">{title}</h3>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg" aria-label="Close">
              <X size={18} />
            </button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

const field = 'bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-white/30 transition-colors w-full text-sm';
const label = 'block text-xs text-white/40 mb-1.5 uppercase tracking-widest';

function CourseFormModal({
  initial,
  onSaved,
  onClose,
}: {
  initial: Course | null;
  onSaved: () => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [category, setCategory] = useState(initial?.category ?? '');
  const [price, setPrice] = useState(initial ? String(initial.price_cents / 100) : '');
  const [published, setPublished] = useState(initial?.published ?? false);
  const [description, setDescription] = useState(initial?.description ?? '');
  const [syllabus, setSyllabus] = useState(initial?.syllabus ?? '');
  const [schedule, setSchedule] = useState(initial?.schedule ?? '');
  const [equipment, setEquipment] = useState(initial?.equipment ?? '');
  const [audience, setAudience] = useState(initial?.audience ?? '');
  const [cover, setCover] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slugify = (v: string) => v.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const coverSrc = cover ? URL.createObjectURL(cover) : initial?.cover_image_path ? `${storageBase}/${initial.cover_image_path}` : null;

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      if (!title.trim() || !slug.trim() || !category.trim()) {
        throw new Error('Title, slug and category are required.');
      }
      const input = {
        title: title.trim(),
        slug: slugify(slug),
        category,
        price_cents: Math.round((parseFloat(price) || 0) * 100),
        published,
        description: description.trim(),
        syllabus: syllabus.trim(),
        schedule: schedule.trim(),
        equipment: equipment.trim(),
        audience: audience.trim(),
      };
      const saved = await adminSaveCourse(input, initial?.id);
      if (cover && saved) {
        const path = await adminUploadCover(saved.id, cover);
        await adminSaveCourse({ cover_image_path: path }, saved.id);
      }
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save course.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={initial ? 'Edit Course' : 'New Course'} onClose={onClose}>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className={label}>Cover image</label>
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-xl border border-white/10 overflow-hidden shrink-0 bg-white/5">
              {coverSrc && <img src={coverSrc} alt="Cover preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
            </div>
            <label className="btn-outline py-2 px-4 text-sm flex items-center gap-2 cursor-pointer">
              <ImagePlus size={14} /> Upload
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setCover(e.target.files?.[0] ?? null)} />
            </label>
          </div>
        </div>
        <div>
          <label className={label}>Title</label>
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className={label}>Slug</label>
          <input className={field} value={slug} onChange={(e) => setSlug(slugify(e.target.value))} placeholder="e.g. fat-loss-program" />
        </div>
        <div>
          <label className={label}>Category</label>
          <input className={field} list="admin-categories" value={category} onChange={(e) => setCategory(e.target.value)} />
          <datalist id="admin-categories">
            {CATEGORIES.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        <div>
          <label className={label}>Price (USD)</label>
          <input className={field} type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className={label}>Description</label>
          <textarea className={`${field} h-20`} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label className={label}>Syllabus</label>
          <textarea className={`${field} h-24`} value={syllabus} onChange={(e) => setSyllabus(e.target.value)} />
        </div>
        <div>
          <label className={label}>Schedule</label>
          <textarea className={`${field} h-24`} value={schedule} onChange={(e) => setSchedule(e.target.value)} />
        </div>
        <div>
          <label className={label}>Equipment</label>
          <textarea className={`${field} h-24`} value={equipment} onChange={(e) => setEquipment(e.target.value)} />
        </div>
        <div>
          <label className={label}>Who it is for</label>
          <textarea className={`${field} h-24`} value={audience} onChange={(e) => setAudience(e.target.value)} />
        </div>
        <label className="flex items-center gap-3 md:col-span-2 mt-2 cursor-pointer select-none">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="accent-white" />
          <span className="text-sm text-white/60">Published (visible on the site)</span>
        </label>
      </div>
      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button onClick={onClose} className="btn-outline py-2 text-sm">Cancel</button>
        <button onClick={save} disabled={busy} className="btn-primary py-2 text-sm disabled:opacity-50">
          {busy ? 'Saving…' : 'Save Course'}
        </button>
      </div>
    </Modal>
  );
}

function ContentManager({ course, onClose }: { course: Course; onClose: () => void }) {
  const [items, setItems] = useState<CourseContent[]>([]);
  const [editing, setEditing] = useState<CourseContent | 'new' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    adminListContent(course.id).then(setItems).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load content.'));
  }, [course.id]);

  useEffect(load, [load]);

  const remove = async (id: string) => {
    if (!confirm('Delete this content item?')) return;
    try {
      await adminDeleteContent(id);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed.');
    }
  };

  return (
    <Modal title={`Content — ${course.title}`} onClose={onClose}>
      <div className="space-y-3 mb-6">
        {items.length === 0 && <p className="text-white/40 text-sm">No content yet. Add a guide, diet plan or video.</p>}
        {items.map((item, i) => {
          const meta = CONTENT_TYPES.find((t) => t.value === item.content_type);
          const Icon = meta?.icon ?? FileText;
          return (
            <div key={item.id} className="glass-card p-4 flex items-center gap-4">
              <Icon size={18} className="text-white/60 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{item.title}</p>
                <p className="text-xs text-white/40">
                  #{item.sort_order} · {meta?.label}
                  {item.duration_seconds ? ` · ${Math.round(item.duration_seconds / 60)} min` : ''}
                </p>
              </div>
              <button onClick={() => setEditing(item)} className="p-2 hover:bg-white/10 rounded-lg" aria-label="Edit">
                <Pencil size={15} />
              </button>
              <button onClick={() => remove(item.id)} className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-red-400" aria-label="Delete">
                <Trash2 size={15} />
              </button>
            </div>
          );
        })}
      </div>
      <button onClick={() => setEditing('new')} className="btn-primary py-2 text-sm flex items-center gap-2">
        <Plus size={15} /> Add Content
      </button>
      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      {editing !== null && (
        <ContentFormModal
          course={course}
          initial={editing === 'new' ? null : editing}
          onSaved={() => {
            setEditing(null);
            load();
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </Modal>
  );
}

function ContentFormModal({
  course,
  initial,
  onSaved,
  onClose,
}: {
  course: Course;
  initial: CourseContent | null;
  onSaved: () => void;
  onClose: () => void;
}) {
  const [contentType, setContentType] = useState(initial?.content_type ?? 'pdf');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [duration, setDuration] = useState(initial?.duration_seconds ? String(Math.round(initial.duration_seconds / 60)) : '');
  const [sortOrder, setSortOrder] = useState(initial?.sort_order ? String(initial.sort_order) : '');
  const [externalUrl, setExternalUrl] = useState(initial?.external_url ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { icon: TypeIcon } = CONTENT_TYPES.find((t) => t.value === contentType) ?? CONTENT_TYPES[0];

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      if (!title.trim()) throw new Error('Title is required.');
      let storagePath = initial?.storage_path ?? null;
      if (file) {
        const path = await adminContentUploadPath(contentType, course.id, file.name);
        await adminUploadStorage(CONTENT_BUCKET[contentType], path, file);
        storagePath = path;
      }
      const input = {
        course_id: course.id,
        content_type: contentType,
        title: title.trim(),
        duration_seconds: contentType === 'video' && duration ? Math.round(parseFloat(duration) * 60) : null,
        sort_order: parseInt(sortOrder, 10) || 0,
        bucket: CONTENT_BUCKET[contentType],
        storage_path: storagePath ?? '',
        external_url: externalUrl.trim() || null,
        notes: notes.trim() || null,
      };
      await adminSaveContent(input, initial?.id);
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save content.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={initial ? 'Edit Content' : 'New Content'} onClose={onClose}>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className={label}>Type</label>
          <div className="flex gap-2">
            {CONTENT_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setContentType(t.value)}
                className={`flex-1 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors ${
                  contentType === t.value ? 'bg-white text-black' : 'bg-white/5 text-white/60 hover:text-white'
                }`}
              >
                <t.icon size={15} /> {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className={label}>Title</label>
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Sort order</label>
            <input className={field} type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
          </div>
          {contentType === 'video' && (
            <div>
              <label className={label}>Duration (min)</label>
              <input className={field} type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
            </div>
          )}
        </div>
        <div className="md:col-span-2">
          <label className={label}>Upload file</label>
          <label className={`${field} flex items-center gap-2 cursor-pointer`}>
            <TypeIcon size={15} />
            <span className="text-white/50 truncate">{file ? file.name : initial?.storage_path || 'Choose a file (MP4 / PDF / MD)'}</span>
            <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
        </div>
        <div className="md:col-span-2">
          <label className={label}>External URL <span className="normal-case text-white/30">(optional — hosted video / PDF / docs link)</span></label>
          <input className={field} value={externalUrl} onChange={(e) => setExternalUrl(e.target.value)} placeholder="https://…" />
        </div>
        {contentType === 'diet' && (
          <div className="md:col-span-2">
            <label className={label}>Plan (rendered as a printable document when no file/URL)</label>
            <textarea className={`${field} h-36`} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        )}
      </div>
      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button onClick={onClose} className="btn-outline py-2 text-sm">Cancel</button>
        <button onClick={save} disabled={busy} className="btn-primary py-2 text-sm disabled:opacity-50">
          {busy ? 'Saving…' : 'Save Content'}
        </button>
      </div>
    </Modal>
  );
}

export default function CoursesSection() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Course | 'new' | null>(null);
  const [managing, setManaging] = useState<Course | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    adminListCourses()
      .then(setCourses)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load courses.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const remove = async (course: Course) => {
    if (!confirm(`Delete "${course.title}"? Its content, enrollments and orders will also be removed.`)) return;
    try {
      await adminDeleteCourse(course.id);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed.');
    }
  };

  if (loading) return <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl">Courses</h2>
        <button onClick={() => setEditing('new')} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
          <Plus size={15} /> New Course
        </button>
      </div>

      {error && <p className="text-red-400 text-sm glass-card p-4">{error}</p>}

      <div className="space-y-3">
        {courses.length === 0 && <p className="text-white/40">No courses yet.</p>}
        {courses.map((course) => (
          <div key={course.id} className="glass-card p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-white/5">
              {course.cover_image_path && (
                <img src={`${storageBase}/${course.cover_image_path}`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <p className="font-medium truncate">{course.title}</p>
                <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full ${course.published ? 'bg-white/15 text-white' : 'bg-white/5 text-white/30'}`}>
                  {course.published ? 'Published' : 'Draft'}
                </span>
              </div>
              <p className="text-xs text-white/40 truncate">
                {course.slug} · {course.category} · {formatPrice(course.price_cents)}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setManaging(course)}
                className="p-2 hover:bg-white/10 rounded-lg flex items-center gap-2 text-sm text-white/70"
              >
                <Link2 size={15} className="md:hidden" />
                <span className="hidden md:inline">Content</span>
              </button>
              <button onClick={() => setEditing(course)} className="p-2 hover:bg-white/10 rounded-lg" aria-label="Edit course">
                <Pencil size={15} />
              </button>
              <button onClick={() => remove(course)} className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-red-400" aria-label="Delete course">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing !== null && (
        <CourseFormModal
          initial={editing === 'new' ? null : editing}
          onSaved={load}
          onClose={() => setEditing(null)}
        />
      )}
      {managing && <ContentManager course={managing} onClose={() => setManaging(null)} />}
    </div>
  );
}