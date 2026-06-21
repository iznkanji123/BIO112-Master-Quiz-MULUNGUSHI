import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import {
  FlaskConical,
  Brain,
  Trophy,
  Clock,
  BarChart3,
  BookOpen,
  Target,
  Zap,
} from 'lucide-react';

export default function Home() {
  const { user } = useAuth();

  const features = [
    { icon: Brain, title: 'Practice Mode', desc: 'Unlimited questions with instant feedback.' },
    { icon: Clock, title: 'Exam Mode', desc: '50 questions, 60 minutes, timed assessment.' },
    { icon: BarChart3, title: 'Analytics', desc: 'Track strengths, weaknesses, and progress.' },
    { icon: Trophy, title: 'Leaderboard', desc: 'Compete weekly with fellow biology students.' },
    { icon: Target, title: 'Review', desc: 'Bookmark and revisit difficult questions.' },
    { icon: Zap, title: 'Gamification', desc: 'Earn XP, badges, and level up your skills.' },
  ];

  return (
    <div className="bg-[var(--bg)]">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/30 dark:to-[var(--bg)] opacity-50" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-sm font-medium mb-6">
                <FlaskConical className="h-4 w-4" />
                BIO112 Master Quiz
              </div>
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
                Master Biology <span className="text-emerald-600 dark:text-emerald-400">One Question at a Time</span>
              </h1>
              <p className="text-lg text-[var(--muted)] mb-8 max-w-lg">
                Join thousands of university students preparing for biology exams with adaptive quizzes, detailed analytics, and competitive leaderboards.
              </p>
              <div className="flex flex-wrap gap-4">
                {user ? (
                  <Link
                    to="/dashboard"
                    className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition shadow-lg shadow-emerald-600/20"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/signup"
                      className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition shadow-lg shadow-emerald-600/20"
                    >
                      Get Started Free
                    </Link>
                    <Link
                      to="/login"
                      className="px-6 py-3 rounded-xl border-2 border-[var(--border)] font-semibold hover:bg-[var(--hover)] transition"
                    >
                      Sign In
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-3xl shadow-2xl p-6 md:p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-semibold">Cell Biology</p>
                      <p className="text-xs text-[var(--muted)]">Question 1 of 50</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">85%</span>
                </div>
                <p className="font-medium mb-4">Which organelle is known as the powerhouse of the cell?</p>
                <div className="space-y-2">
                  {['Nucleus', 'Ribosome', 'Mitochondrion', 'Golgi Apparatus'].map((opt, i) => (
                    <div
                      key={opt}
                      className={`p-3 rounded-lg border text-sm ${
                        opt === 'Mitochondrion'
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                          : 'border-[var(--border)]'
                      }`}
                    >
                      {String.fromCharCode(65 + i)}. {opt}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Everything you need to ace Biology</h2>
          <p className="text-[var(--muted)]">Comprehensive tools designed for university-level success.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 hover:shadow-md transition"
            >
              <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 w-fit mb-4">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-[var(--muted)]">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
