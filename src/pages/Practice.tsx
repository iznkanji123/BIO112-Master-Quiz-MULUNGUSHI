import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Shuffle, ArrowRight } from 'lucide-react';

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

export default function Practice() {
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const navigate = useNavigate();

  const start = () => {
    const params = new URLSearchParams();
    params.set('mode', 'practice');
    params.set('category', category);
    params.set('difficulty', difficulty);
    navigate(`/quiz?${params.toString()}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Practice Mode</h1>
            <p className="text-[var(--muted)]">Unlimited questions with instant feedback</p>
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

          <div>
            <label className="block text-sm font-medium mb-2">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] outline-none focus:border-emerald-500"
            >
              <option value="all">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-sm text-[var(--muted)]">
            <Shuffle className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <p>Questions are randomized. You'll see the correct answer and explanation immediately after each selection, then advance automatically.</p>
          </div>

          <button
            onClick={start}
            className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition flex items-center justify-center gap-2"
          >
            Start Practice <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
