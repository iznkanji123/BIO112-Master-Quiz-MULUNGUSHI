import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, CheckCircle2, XCircle, Bookmark, Loader2, Trophy, Flame } from 'lucide-react';
import supabase from '../lib/supabase';
import QuestionCard from './QuestionCard';

interface Question {
  id: number;
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  category: string;
  difficulty: string;
}

interface AnswerRecord {
  question_id: number;
  selected: string;
  correct: boolean;
}

export default function QuizEngine() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const mode = params.get('mode') as 'practice' | 'exam';
  const category = params.get('category') || 'all';
  const difficulty = params.get('difficulty') || 'all';

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(mode === 'exam' ? 3600 : 0);
  const [completed, setCompleted] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [streak, setStreak] = useState(0);
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const answersRef = useRef<AnswerRecord[]>([]);

  useEffect(() => {
    const load = async () => {
      const qParams = new URLSearchParams();
      qParams.set('mode', mode);
      if (category !== 'all') qParams.set('category', category);
      if (difficulty !== 'all') qParams.set('difficulty', difficulty);
      const res = await fetch(`/api/questions?${qParams.toString()}`);
      const data = await res.json();
      setQuestions(data);
      setLoading(false);
    };
    load();
  }, [mode, category, difficulty]);

  useEffect(() => {
    if (mode !== 'exam' || completed) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { finish(answersRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [mode, completed]);

  const currentQuestion = questions[currentIndex];

  const handleSelect = (option: string) => {
    if (showResult || completed || !currentQuestion) return;
    setSelected(option);
    const isCorrect = option === currentQuestion.correct_answer;
    const record: AnswerRecord = { question_id: currentQuestion.id, selected: option, correct: isCorrect };
    setAnswers((prev) => {
      const next = [...prev, record];
      answersRef.current = next;
      return next;
    });
    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }

    if (mode === 'practice') {
      setShowResult(true);
      setTimeout(() => nextQuestion([...answers, record]), 2000);
    } else {
      nextQuestion([...answers, record]);
    }
  };

  const nextQuestion = (currentAnswers: AnswerRecord[]) => {
    if (currentIndex + 1 >= questions.length) {
      finish(currentAnswers);
      return;
    }
    setSelected(null);
    setShowResult(false);
    setCurrentIndex((i) => i + 1);
  };

  const finish = async (finalAnswers: AnswerRecord[]) => {
    if (completed) return;
    setCompleted(true);
    if (timerRef.current) clearInterval(timerRef.current);

    const correctCount = finalAnswers.filter((a) => a.correct).length;
    const total = questions.length || 1;
    const percentage = Math.round((correctCount / total) * 100);
    const timeTaken = mode === 'exam' ? 3600 - timeLeft : 0;
    const baseXp = correctCount * 10;
    const streakBonus = Math.max(0, streak - 5) * 5;
    const totalXp = baseXp + streakBonus;
    setXpEarned(totalXp);

    const session = await supabase.auth.getSession();
    const token = session.data.session?.access_token;
    if (token) {
      await fetch('/api/quiz-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          mode,
          category,
          score: correctCount,
          total,
          percentage,
          time_taken: timeTaken,
          xp_earned: totalXp,
          answers: finalAnswers,
        }),
      });

      const badges: string[] = [];
      const profileRes = await fetch('/api/user-profile', { headers: { Authorization: `Bearer ${token}` } });
      const profile = await profileRes.json();
      if ((profile.quizzes_taken || 0) === 0) badges.push('first_quiz');
      if ((profile.streak || 0) >= 3) badges.push('streak_3');
      if ((profile.streak || 0) >= 7) badges.push('streak_7');
      if ((profile.total_xp || 0) + totalXp >= 1000) badges.push('master_1000');
      if (mode === 'exam' && timeTaken < 1800 && percentage >= 70) badges.push('speed_demon');

      const awarded: string[] = [];
      for (const badge of badges) {
        const res = await fetch('/api/achievements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ badge }),
        });
        const result = await res.json();
        if (!result.alreadyExists) awarded.push(badge);
      }
      setNewAchievements(awarded);
    }
  };

  const toggleBookmark = async () => {
    if (!currentQuestion) return;
    const session = await supabase.auth.getSession();
    const token = session.data.session?.access_token;
    if (!token) return;
    const isBookmarked = bookmarkedIds.includes(currentQuestion.id);
    if (isBookmarked) {
      await fetch(`/api/bookmarks?question_id=${currentQuestion.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookmarkedIds((prev) => prev.filter((id) => id !== currentQuestion.id));
    } else {
      await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ question_id: currentQuestion.id }),
      });
      setBookmarkedIds((prev) => [...prev, currentQuestion.id]);
    }
  };

  useEffect(() => {
    const loadBookmarks = async () => {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;
      if (!token) return;
      const res = await fetch('/api/bookmarks', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setBookmarkedIds(data.map((b: any) => b.question_id));
    };
    loadBookmarks();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (completed) {
    const percentage = questions.length ? Math.round((score / questions.length) * 100) : 0;
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-xl p-8 text-center"
        >
          <div className="inline-flex items-center justify-center p-4 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 mb-6">
            <Trophy className="h-10 w-10" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Quiz Complete!</h1>
          <p className="text-[var(--muted)] mb-8">{mode === 'exam' ? 'Exam mode' : 'Practice mode'} • {questions.length} questions</p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <p className="text-3xl font-bold text-emerald-600">{percentage}%</p>
              <p className="text-xs text-[var(--muted)]">Score</p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <p className="text-3xl font-bold text-emerald-600">{score}/{questions.length}</p>
              <p className="text-xs text-[var(--muted)]">Correct</p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <p className="text-3xl font-bold text-emerald-600">+{xpEarned}</p>
              <p className="text-xs text-[var(--muted)]">XP</p>
            </div>
          </div>

          {newAchievements.length > 0 && (
            <div className="mb-8 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <p className="font-semibold text-amber-800 dark:text-amber-200 mb-2 flex items-center justify-center gap-2">
                <Flame className="h-4 w-4" /> New Achievements
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {newAchievements.map((b) => (
                  <span key={b} className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-sm font-medium capitalize">{b.replace(/_/g, ' ')}</span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition"
            >
              View Dashboard
            </button>
            <button
              onClick={() => navigate('/review?type=incorrect')}
              className="px-6 py-3 rounded-xl border border-[var(--border)] font-semibold hover:bg-[var(--hover)] transition"
            >
              Review Incorrect
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="h-2 w-32 bg-[var(--border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
            />
          </div>
          <span className="text-sm text-[var(--muted)]">{currentIndex + 1}/{questions.length}</span>
        </div>
        <div className="flex items-center gap-4">
          {mode === 'exam' && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-sm font-medium">
              <Timer className="h-4 w-4 text-emerald-600" />
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </div>
          )}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 text-sm font-medium">
            <CheckCircle2 className="h-4 w-4" /> {score}
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 text-sm font-medium">
            <XCircle className="h-4 w-4" /> {currentIndex - score}
          </div>
          <button
            onClick={toggleBookmark}
            className={`p-2 rounded-lg border transition ${bookmarkedIds.includes(currentQuestion?.id) ? 'bg-emerald-100 dark:bg-emerald-900/30 border-emerald-300 text-emerald-600' : 'border-[var(--border)] text-[var(--muted)] hover:bg-[var(--hover)]'}`}
            aria-label="Bookmark"
          >
            <Bookmark className={`h-4 w-4 ${bookmarkedIds.includes(currentQuestion?.id) ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion?.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {currentQuestion && (
            <QuestionCard
              question={currentQuestion}
              selected={selected}
              showResult={showResult}
              onSelect={handleSelect}
              index={currentIndex}
              total={questions.length}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
