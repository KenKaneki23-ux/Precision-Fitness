import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { DollarSign, Users, BookOpenCheck, TrendingUp } from 'lucide-react';
import { adminGetStats, formatPrice, type AdminStats } from '../../lib/api';

const axisStyle = { fill: 'rgba(255,255,255,0.4)', fontSize: 11 };
const gridStyle = { stroke: 'rgba(255,255,255,0.08)' };
const tooltipStyle = {
  contentStyle: {
    background: '#111',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 12,
    color: '#fff',
  },
  labelStyle: { color: 'rgba(255,255,255,0.6)' },
};

export default function AnalyticsSection() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminGetStats().then(setStats).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load analytics.'));
  }, []);

  if (error) return <p className="text-red-400 text-sm glass-card p-4">{error}</p>;
  if (!stats) return <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin" />;

  const cards = [
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: DollarSign },
    { label: 'Active Members', value: String(stats.totalUsers), icon: Users },
    { label: 'Enrollments', value: String(stats.totalEnrollments), icon: BookOpenCheck },
    { label: 'Avg Completion', value: `${stats.completionRate}%`, icon: TrendingUp },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="glass-card p-6">
            <Icon size={18} className="text-white/60 mb-4" />
            <p className="font-serif text-2xl md:text-3xl mb-1">{value}</p>
            <p className="text-xs text-white/40 uppercase tracking-widest">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-medium mb-6">Revenue — last 6 months</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={stats.revenueByMonth}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fff" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#fff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" {...gridStyle} vertical={false} />
              <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={46} />
              <Tooltip {...tooltipStyle} formatter={(v) => [formatPrice(Number(v)), 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#fff" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-medium mb-6">New members — last 6 months</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats.signupsByMonth}>
              <CartesianGrid strokeDasharray="3 3" {...gridStyle} vertical={false} />
              <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={30} allowDecimals={false} />
              <Tooltip {...tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar dataKey="signups" fill="rgba(255,255,255,0.85)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-medium mb-6">Enrollments by course</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats.enrollmentsByCourse} layout="vertical" margin={{ left: 8, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" {...gridStyle} horizontal={false} />
              <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="course" width={110} tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar dataKey="enrollments" fill="rgba(255,255,255,0.85)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-medium mb-6">Completion by course</h3>
          <div className="space-y-5">
            {stats.completionByCourse.map((c) => (
              <div key={c.course}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-white/60 truncate pr-4">{c.course}</span>
                  <span className="text-white/80">{c.rate}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/10 rounded-full">
                  <div className="h-full bg-white rounded-full transition-all duration-700" style={{ width: `${c.rate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}