import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, LayoutGrid, Users, ArrowRight, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AnalyticsSection from './admin/AnalyticsSection';
import CoursesSection from './admin/CoursesSection';
import UsersSection from './admin/UsersSection';

type Section = 'overview' | 'courses' | 'users';

const sections: { id: Section; icon: typeof LayoutGrid; label: string }[] = [
  { id: 'overview', icon: BarChart3, label: 'Overview' },
  { id: 'courses', icon: LayoutGrid, label: 'Courses & Content' },
  { id: 'users', icon: Users, label: 'Members' },
];

export default function AdminPage() {
  const { signOut } = useAuth();
  const [section, setSection] = useState<Section>('overview');

  return (
    <div className="min-h-screen bg-black md:h-screen flex overflow-hidden">
      <aside className="w-20 md:w-64 border-r border-white/10 p-6 flex flex-col gap-12">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <div className="w-4 h-4 bg-black rounded-sm rotate-45" />
          </div>
          <span className="hidden lg:block font-serif font-bold">PRECISION</span>
        </div>
        <div className="flex items-center gap-3 px-2 -mt-6">
          <ShieldCheck size={16} className="text-white/40" />
          <span className="hidden lg:block text-xs uppercase tracking-widest text-white/40">Admin</span>
        </div>
        <div className="flex flex-col gap-2">
          {sections.map((item) => (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              className={`flex items-center gap-4 p-3 rounded-xl transition-colors ${section === item.id ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            >
              <item.icon size={20} />
              <span className="hidden lg:block text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-auto flex flex-col gap-1">
          <Link to="/" className="p-3 text-white/40 hover:text-white text-sm flex items-center gap-2 rounded-xl hover:bg-white/5">
            <ArrowRight size={16} className="rotate-180" />
            <span className="hidden lg:block">Back to Site</span>
          </Link>
          <button onClick={() => signOut()} className="p-3 text-white/40 hover:text-white text-sm flex items-center gap-2 rounded-xl hover:bg-white/5">
            <LogOut size={16} />
            <span className="hidden lg:block">Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        {section === 'overview' && (
          <>
            <header className="mb-8">
              <h2 className="font-serif text-4xl">Overview</h2>
              <p className="text-white/40 mt-1">Platform analytics across revenue, members and completion.</p>
            </header>
            <AnalyticsSection />
          </>
        )}
        {section === 'courses' && (
          <>
            <header className="mb-8">
              <h2 className="font-serif text-4xl">Courses & Content</h2>
              <p className="text-white/40 mt-1">Create and edit courses, covers and enrolled-only content.</p>
            </header>
            <CoursesSection />
          </>
        )}
        {section === 'users' && (
          <>
            <header className="mb-8">
              <h2 className="font-serif text-4xl">Members</h2>
              <p className="text-white/40 mt-1">Everyone who confirmed an account.</p>
            </header>
            <UsersSection />
          </>
        )}
      </main>
    </div>
  );
}