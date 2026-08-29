import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <div className="w-4 h-4 bg-black rounded-sm rotate-45" />
          </div>
          <span className="font-serif text-xl font-bold tracking-tight">PRECISION</span>
        </Link>
        <div className="glass-card p-8 md:p-10 text-center">
          <h1 className="font-serif text-3xl mb-3">Page not found</h1>
          <p className="text-white/40 text-sm mb-8">
            That URL doesn&apos;t exist on this site. Head back to a page that does.
          </p>
          <div className="flex flex-col gap-3">
            <Link to="/" className="btn-primary w-full">Back to Home</Link>
            <Link to="/dashboard" className="btn-outline w-full">Member Dashboard</Link>
            <Link to="/admin" className="btn-outline w-full">Admin Dashboard</Link>
          </div>
        </div>
      </div>
    </div>
  );
}