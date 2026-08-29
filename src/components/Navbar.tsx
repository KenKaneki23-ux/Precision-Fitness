import { Shield, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { scrollToId } from '../lib/scroll';

const LINKS = [
  { label: 'Programs', id: 'programs' },
  { label: 'Trainers', id: 'transformations' },
  { label: 'About', id: 'stories' },
  { label: 'Contact', id: 'get-started' },
];

export default function Navbar() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-black/50 backdrop-blur-lg border-b border-white/5">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
          <div className="w-4 h-4 bg-black rounded-sm rotate-45" />
        </div>
        <span className="font-serif text-xl font-bold tracking-tight">PRECISION</span>
      </div>
      <div className="hidden md:flex items-center gap-8 text-[10px] uppercase tracking-[0.2em] font-medium text-white/60">
        {LINKS.map((link) => (
          <button
            key={link.label}
            onClick={() => scrollToId(link.id)}
            className="hover:text-white transition-colors"
          >
            {link.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        {isAdmin && (
          <button
            onClick={() => navigate('/admin')}
            className="p-2 flex items-center gap-2 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white"
            aria-label="Admin dashboard"
          >
            <Shield size={20} />
            <span className="hidden lg:block text-xs uppercase tracking-widest font-medium">Admin</span>
          </button>
        )}
        <button
          onClick={() => navigate(user ? '/dashboard' : '/login')}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
          aria-label="Account"
        >
          <User size={20} />
        </button>
      </div>
    </nav>
  );
}