import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, AlertCircle, ArrowRight, FlaskConical } from 'lucide-react';

const categories = [
  'all',
  'Cell Biology',
  'Genetics',
  'Ecology',
  'Evolution',
  'Physiology',
  'Biochemistry',
  'Molecular Biology',
  'Microbiology',
];

export default function Exam() {
  const [category, setCategory] = useState('all');
  const navigate = useNavigate();

  const start = () => {
    const params = new URLSearchParams();
    params.set('mode', 'exam');
    params.set('category', category);
    navigate(`/quiz?${params.toString()}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
            <FlaskConical className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Exam Mode</h1>
            <p className="text-[var(--muted)]">50 questions · 60 minutes · Final results only</p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] outline-none focus:border-emerald-500"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-center">
              <p className="text-2xl font-bold text-emerald-600">50</p>
              <p className="text-xs text-[var(--muted)]">Questions</p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-center">
              <p className="text-2xl font-bold text-emerald-600">60</p>
              <p className="text-xs text-[var(--muted)]">Minutes</p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-center">
              <p className="text-2xl font-bold text-emerald-600">100%</p>
              <p className="text-xs text-[var(--muted)]">Focus</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-sm text-[var(--muted)]">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p>No instant feedback during the exam. You'll see your score, explanations, and a full review at the end. The timer cannot be paused.</p>
          </div>

          <button
            onClick={start}
            className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition flex items-center justify-center gap-2"
          >
            Start Exam <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
