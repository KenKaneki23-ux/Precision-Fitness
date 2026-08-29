import { supabase } from './supabase';
import type { Database } from './database.types';

type Tables = Database['public']['Tables'];

export type Course = Tables['courses']['Row'];
export type CourseContent = Tables['course_content']['Row'];
export type BmiCategory = 'underweight' | 'healthy' | 'overweight' | 'obese';

export interface EnrollmentWithCourse {
  id: string;
  status: string;
  course: Course | null;
}

const COURSE_IMAGES_BUCKET = 'course-images';
const storageBase = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/${COURSE_IMAGES_BUCKET}`;

const FALLBACK_COVER: Record<string, string> = {
  'fat-loss': 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=2070&auto=format&fit=crop',
  'muscle-gain': 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  'lean-body': 'https://images.unsplash.com/photo-1518611012118-2969c6360227?q=80&w=2070&auto=format&fit=crop',
  'performance-strength': 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=2070&auto=format&fit=crop',
};

const RECOMMENDED_SLUG: Record<BmiCategory, string> = {
  underweight: 'muscle-gain-program',
  healthy: 'lean-body-program',
  overweight: 'fat-loss-program',
  obese: 'fat-loss-program',
};

export function classifyBmi(bmi: number): BmiCategory {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'healthy';
  if (bmi < 30) return 'overweight';
  return 'obese';
}

export function recommendCourseSlug(category: BmiCategory): string {
  return RECOMMENDED_SLUG[category];
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function courseCover(course: Pick<Course, 'category' | 'cover_image_path'>): string {
  if (course.cover_image_path) return `${storageBase}/${course.cover_image_path}`;
  return FALLBACK_COVER[course.category] ?? FALLBACK_COVER['performance-strength'];
}

export async function getPublishedCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getCourseById(id: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', id)
    .eq('published', true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getCourseBySlug(slug: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function hasActiveEnrollment(courseId: string): Promise<boolean> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const { data, error } = await supabase
    .from('enrollments')
    .select('id')
    .eq('course_id', courseId)
    .eq('user_id', user.id)
    .eq('status', 'active')
    .maybeSingle();
  if (error) throw error;
  return data !== null;
}

export async function enrollInCourse(course: Course): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('You must be signed in to enroll.');

  const { error: orderError } = await supabase.from('orders').insert({
    user_id: user.id,
    course_id: course.id,
    amount_cents: course.price_cents,
  });
  if (orderError) throw orderError;

  const { error: enrollError } = await supabase.from('enrollments').insert({
    user_id: user.id,
    course_id: course.id,
    price_cents: course.price_cents,
  });
  if (enrollError) throw enrollError;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function getMyEnrollments(): Promise<EnrollmentWithCourse[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from('enrollments')
    .select('id, status, course:course_id(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as EnrollmentWithCourse[];
}

export async function getCourseContent(courseIds: string[]): Promise<CourseContent[]> {
  if (courseIds.length === 0) return [];
  const { data, error } = await supabase
    .from('course_content')
    .select('*')
    .in('course_id', courseIds)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getMyProgress(): Promise<Set<string>> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Set();
  const { data, error } = await supabase
    .from('user_progress')
    .select('content_id')
    .eq('user_id', user.id);
  if (error) throw error;
  return new Set((data ?? []).map((row) => row.content_id));
}

export async function setContentCompleted(contentId: string, completed: boolean): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  const query = { user_id: user.id, content_id: contentId };
  const { error } = completed
    ? await supabase.from('user_progress').insert(query)
    : await supabase.from('user_progress').delete().eq('user_id', user.id).eq('content_id', contentId);
  if (error) throw error;
}

export async function resolveContentUrl(
  content: Pick<CourseContent, 'external_url' | 'bucket' | 'storage_path'>,
): Promise<string> {
  if (content.external_url) return content.external_url;
  const { data, error } = await supabase.storage
    .from(content.bucket)
    .createSignedUrl(content.storage_path, 3600);
  if (error) throw error;
  return data.signedUrl;
}

export function notesDocumentUrl(title: string, notes: string): string {
  const body = notes
    .split('\n')
    .map((line) => (line.trim() ? `<p>${escapeHtml(line)}</p>` : ''))
    .join('');
  const html =
    `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>` +
    `<style>body{font-family:system-ui,serif;max-width:44rem;margin:0 auto;padding:3rem 1.5rem;color:#111}` +
    `h1{font-size:1.4rem}p{font-size:1rem;line-height:1.7}</style></head>` +
    `<body><h1>${escapeHtml(title)}</h1>${body}</body></html>`;
  return URL.createObjectURL(new Blob([html], { type: 'text/html' }));
}

export const COURSE_COVER_BUCKET = 'course-images';
export const CONTENT_BUCKET: Record<string, string> = {
  pdf: 'course-files',
  diet: 'course-files',
  video: 'course-videos',
};

export async function adminListCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function adminSaveCourse(
  input: Partial<Database['public']['Tables']['courses']['Insert']>,
  id?: string,
): Promise<Course | null> {
  if (id) {
    const { data, error } = await supabase
      .from('courses')
      .update(input as Database['public']['Tables']['courses']['Update'])
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from('courses')
    .insert(input as Database['public']['Tables']['courses']['Insert'])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function adminDeleteCourse(id: string): Promise<void> {
  const { error } = await supabase.from('courses').delete().eq('id', id);
  if (error) throw error;
}

export async function adminUploadCover(courseId: string, file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const path = `${courseId}/cover.${ext}`;
  await adminUploadStorage(COURSE_COVER_BUCKET, path, file);
  return path;
}

export async function adminUploadStorage(bucket: string, path: string, file: File): Promise<void> {
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: true,
    contentType: file.type,
  });
  if (error) throw error;
}

export async function adminContentUploadPath(
  contentType: string,
  courseId: string,
  fileName: string,
): Promise<string> {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? 'bin';
  const base = fileName.replace(/\.[^.]+$/, '').replace(/[^a-z0-9-_]+/gi, '-').slice(0, 40);
  return `${courseId}/${Date.now()}-${base}.${ext}`;
}

export async function adminListContent(courseId: string): Promise<CourseContent[]> {
  const { data, error } = await supabase
    .from('course_content')
    .select('*')
    .eq('course_id', courseId)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function adminSaveContent(
  input: Partial<Database['public']['Tables']['course_content']['Insert']>,
  id?: string,
): Promise<CourseContent | null> {
  if (id) {
    const { data, error } = await supabase
      .from('course_content')
      .update(input as Database['public']['Tables']['course_content']['Update'])
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from('course_content')
    .insert(input as Database['public']['Tables']['course_content']['Insert'])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function adminDeleteContent(id: string): Promise<void> {
  const { error } = await supabase.from('course_content').delete().eq('id', id);
  if (error) throw error;
}

export interface AdminStats {
  totalRevenue: number;
  totalUsers: number;
  totalEnrollments: number;
  totalContent: number;
  completedContent: number;
  completionRate: number;
  revenueByMonth: { month: string; revenue: number }[];
  signupsByMonth: { month: string; signups: number }[];
  enrollmentsByCourse: { course: string; enrollments: number }[];
  completionByCourse: { course: string; rate: number }[];
}

const lastMonths = (n: number): string[] => {
  const now = new Date();
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return out;
};

export async function adminGetStats(): Promise<AdminStats> {
  const [orders, profiles, enrollments, content, progress, courses] = await Promise.all([
    supabase.from('orders').select('amount_cents, created_at'),
    supabase.from('profiles').select('created_at'),
    supabase.from('enrollments').select('id, created_at, course_id, user_id'),
    supabase.from('course_content').select('id, course_id'),
    supabase.from('user_progress').select('content_id'),
    supabase.from('courses').select('id, title'),
  ]);
  const fail = [orders, profiles, enrollments, content, progress, courses].find((r) => r.error);
  if (fail) throw fail.error;

  const months = lastMonths(6);
  const monthLabel = (iso: string) => iso.slice(0, 7);

  const revenueByMonth = months.map((month) => ({
    month,
    revenue: orders.data!.filter((o) => monthLabel(o.created_at) === month).reduce((s, o) => s + o.amount_cents, 0),
  }));

  const signupsByMonth = months.map((month) => ({
    month,
    signups: profiles.data!.filter((p) => monthLabel(p.created_at) === month).length,
  }));

  const contentByCourse = new Map<string, number>();
  content.data!.forEach((c) => contentByCourse.set(c.course_id, (contentByCourse.get(c.course_id) ?? 0) + 1));
  const completionPerCourseId = new Map<string, number>();
  const progressByContent = new Map<string, number>();
  progress.data!.forEach((p) => progressByContent.set(p.content_id, (progressByContent.get(p.content_id) ?? 0) + 1));
  content.data!.forEach((c) => {
    completionPerCourseId.set(c.course_id, (completionPerCourseId.get(c.course_id) ?? 0) + (progressByContent.get(c.id) ?? 0));
  });

  const titleById = new Map(courses.data!.map((c) => [c.id, c.title]));
  const enrollmentsByCourse: AdminStats['enrollmentsByCourse'] = [];
  const completionByCourse: AdminStats['completionByCourse'] = [];
  courses.data!.forEach((c) => {
    enrollmentsByCourse.push({
      course: c.title,
      enrollments: enrollments.data!.filter((e) => e.course_id === c.id).length,
    });
    const total = contentByCourse.get(c.id) ?? 0;
    const done = completionPerCourseId.get(c.id) ?? 0;
    completionByCourse.push({ course: c.title, rate: total ? Math.round((done / total) * 100) : 0 });
  });

  return {
    totalRevenue: orders.data!.reduce((s, o) => s + o.amount_cents, 0),
    totalUsers: profiles.data!.length,
    totalEnrollments: enrollments.data!.length,
    totalContent: content.data!.length,
    completedContent: progress.data!.length,
    completionRate: content.data!.length
      ? Math.round((progress.data!.length / content.data!.length) * 100)
      : 0,
    revenueByMonth,
    signupsByMonth,
    enrollmentsByCourse,
    completionByCourse,
  };
}

export interface AdminUserRow {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
  enrollments: number;
  completed: number;
}

export async function adminListUsers(): Promise<AdminUserRow[]> {
  const [profiles, enrollments, progress, content] = await Promise.all([
    supabase.from('profiles').select('id, email, full_name, created_at').order('created_at'),
    supabase.from('enrollments').select('user_id'),
    supabase.from('user_progress').select('user_id'),
    supabase.from('course_content').select('id'),
  ]);
  const fail = [profiles, enrollments, progress, content].find((r) => r.error);
  if (fail) throw fail.error;

  const enrollCount = new Map<string, number>();
  enrollments.data!.forEach((e) => enrollCount.set(e.user_id, (enrollCount.get(e.user_id) ?? 0) + 1));
  const doneCount = new Map<string, number>();
  progress.data!.forEach((p) => doneCount.set(p.user_id, (doneCount.get(p.user_id) ?? 0) + 1));

  return (profiles.data ?? []).map((p) => ({
    id: p.id,
    email: p.email,
    full_name: p.full_name,
    created_at: p.created_at,
    enrollments: enrollCount.get(p.id) ?? 0,
    completed: doneCount.get(p.id) ?? 0,
  }));
}