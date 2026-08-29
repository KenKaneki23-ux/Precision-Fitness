import { useEffect, useState } from 'react';
import { adminListUsers, type AdminUserRow } from '../../lib/api';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function UsersSection() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminListUsers()
      .then(setUsers)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load users.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin" />;
  if (error) return <p className="text-red-400 text-sm glass-card p-4">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-2xl">Members</h2>
      {users.length === 0 ? (
        <div className="glass-card p-10 text-center text-white/40">
          No members yet. Users who sign up and confirm their email appear here.
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-white/40 border-b border-white/10">
                <th className="p-4 font-medium">Member</th>
                <th className="p-4 font-medium hidden md:table-cell">Joined</th>
                <th className="p-4 font-medium text-center">Courses</th>
                <th className="p-4 font-medium text-center">Completed</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="p-4">
                    <p className="font-medium">{u.full_name || '—'}</p>
                    <p className="text-xs text-white/40">{u.email}</p>
                  </td>
                  <td className="p-4 text-white/40 hidden md:table-cell">{formatDate(u.created_at)}</td>
                  <td className="p-4 text-center text-white/60">{u.enrollments}</td>
                  <td className="p-4 text-center text-white/60">{u.completed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}