import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Flame,
  Target,
  TrendingUp,
  BookOpen,
  Clock,
  Zap,
  Award,
  ChevronRight,
  Loader2,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import supabase from '../lib/supabase';
import AchievementBadge from '../components/AchievementBadge';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#059669', '#047857'];

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;
      if (!token) { setLoading(false); return; }

      try {
        const [profileRes, resultsRes, achRes] = await Promise.all([
          fetch('/api/user-profile', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('/api/quiz-results', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('/api/achievements', { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        const profileData = await profileRes.json();
        const resultsData = await resultsRes.json();
        const achData = await achRes.json();
        setProfile(profileData);
        setResults(resultsData.results || []);
        setAchievements(achData || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading || !profile) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  const avgScore = results.length
    ? (results.reduce((a, b) => a + (b.percentage || 0), 0) / results.length).toFixed(1)
    : 0;
  const highestScore = results.length ? Math.max(...results.map((r) => r.percentage || 0)) : 0;

  const categoryStats: Record<string, { correct: number; total: number }> = {};
  results.forEach((r) => {
    (r.answers || []).forEach((a: any) => {
      const cat = r.category || 'General';
      if (!categoryStats[cat]) categoryStats[cat] = { correct: 0, total: 0 };
      categoryStats[cat].total += 1;
      if (a.correct) categoryStats[cat].correct += 1;
    });
  });
  const categoryData = Object.entries(categoryStats).map(([name, val]) => ({
    name,
    accuracy: val.total ? Math.round((val.correct / val.total) * 100) : 0,
  }));

  const recentHistory = results.slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Student Dashboard</h1>
          <p className="text-[var(--muted)]">Welcome back, {profile.display_name || 'Student'}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/practice"
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition"
          >
            Practice
          </Link>
          <Link
            to="/exam"
            className="px-4 py-2 rounded-xl border border-[var(--border)] font-medium hover:bg-[var(--hover)] transition"
          >
            Exam
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Target} label="Quizzes" value={profile.quizzes_taken || 0} />
        <StatCard icon={TrendingUp} label="Avg Score" value={`${avgScore}%`} />
        <StatCard icon={Trophy} label="Highest" value={`${highestScore}%`} />
        <StatCard icon={Flame} label="Streak" value={`${profile.streak || 0}d`} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-600" /> Topic Strengths
          </h2>
          {categoryData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-20} textAnchor="end" height={60} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-[var(--muted)] text-sm">Complete quizzes to see topic analytics.</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Zap className="h-5 w-5 text-emerald-600" /> Level Progress
          </h2>
          <div className="text-center mb-4">
            <p className="text-4xl font-bold text-emerald-600">{profile.level || 1}</p>
            <p className="text-sm text-[var(--muted)]">Level</p>
          </div>
          <div className="h-3 bg-[var(--bg)] rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-emerald-500 rounded-full"
              style={{ width: `${((profile.total_xp || 0) % 100)}%` }}
            />
          </div>
          <p className="text-sm text-[var(--muted)] text-center">{profile.total_xp || 0} XP total</p>

          <div className="mt-6">
            <h3 className="font-medium mb-2 text-sm">Achievements</h3>
            <div className="space-y-2 max-h-48 overflow-auto pr-1">
              {achievements.length ? (
                achievements.map((a) => (
                  <AchievementBadge key={a.id} badge={a.badge} title={a.title} description={a.description} />
                ))
              ) : (
                <p className="text-xs text-[var(--muted)]">No achievements yet. Keep studying!</p>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-emerald-600" /> Recent Quiz History
          </h2>
          {recentHistory.length ? (
            <div className="space-y-3">
              {recentHistory.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <div>
                    <p className="font-medium text-sm capitalize">{r.mode} • {r.category || 'All'}</p>
                    <p className="text-xs text-[var(--muted)]">{new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-600">{r.percentage}%</p>
                    <p className="text-xs text-[var(--muted)]">{r.score}/{r.total}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[var(--muted)] text-sm">No quizzes taken yet.</p>
          )}
          <Link to="/review?type=incorrect" className="inline-flex items-center gap-1 mt-4 text-sm font-medium text-emerald-600 hover:underline">
            Review incorrect answers <ChevronRight className="h-4 w-4" />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <PieChartIcon className="h-5 w-5 text-emerald-600" /> Performance Overview
          </h2>
          {results.length ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Correct', value: profile.total_correct || 0 },
                      { name: 'Incorrect', value: (profile.total_answered || 0) - (profile.total_correct || 0) },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                  >
                    <Cell fill="#10b981" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-[var(--muted)] text-sm">Take a quiz to see your performance breakdown.</p>
          )}
          <div className="flex justify-center gap-6 mt-2 text-sm">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Correct</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500" /> Incorrect</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 flex items-center gap-3">
      <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xl font-bold">{value}</p>
        <p className="text-xs text-[var(--muted)]">{label}</p>
      </div>
    </div>
  );
}

// Alias to avoid naming conflict with recharts PieChart
function PieChartIcon(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>;
}
