import { useEffect, useState, useRef } from 'react';
import {
  Shield,
  Plus,
  Trash2,
  Edit2,
  Upload,
  Loader2,
  Search,
  LayoutDashboard,
  Users,
  BookOpen,
  Award,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import supabase from '../lib/supabase';

const categories = ['Cell Biology', 'Genetics', 'Ecology', 'Evolution', 'Physiology', 'Biochemistry', 'Molecular Biology', 'Microbiology'];

export default function Admin() {
  const { isAdmin } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'stats' | 'questions' | 'import'>('stats');
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState<any>(null);
  const [form, setForm] = useState({
    id: null as number | null,
    question: '',
    options: ['', '', '', ''],
    correct_answer: '',
    explanation: '',
    category: categories[0],
    difficulty: 'Medium',
  });
  const [importLoading, setImportLoading] = useState(false);

  const getToken = async () => {
    const session = await supabase.auth.getSession();
    return session.data.session?.access_token;
  };

  const fetchQuestions = async () => {
    const res = await fetch('/api/questions?limit=1000');
    setQuestions(await res.json());
  };

  const fetchStats = async () => {
    const token = await getToken();
    const res = await fetch('/api/admin?path=stats', { headers: { Authorization: `Bearer ${token}` } });
    setStats(await res.json());
  };

  useEffect(() => {
    if (!isAdmin) return;
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchQuestions(), fetchStats()]);
      setLoading(false);
    };
    load();
  }, [isAdmin]);

  const saveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    const method = form.id ? 'PUT' : 'POST';
    const res = await fetch('/api/questions', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      resetForm();
      fetchQuestions();
      setActiveTab('questions');
    }
  };

  const deleteQuestion = async (id: number) => {
    if (!confirm('Delete this question?')) return;
    const token = await getToken();
    await fetch(`/api/questions?id=${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    fetchQuestions();
  };

  const editQuestion = (q: any) => {
    setForm({
      id: q.id,
      question: q.question,
      options: q.options,
      correct_answer: q.correct_answer,
      explanation: q.explanation,
      category: q.category,
      difficulty: q.difficulty,
    });
    setActiveTab('questions');
  };

  const resetForm = () => {
    setForm({ id: null, question: '', options: ['', '', '', ''], correct_answer: '', explanation: '', category: categories[0], difficulty: 'Medium' });
  };

  const handleBulkImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportLoading(true);
    const text = await file.text();
    const token = await getToken();
    try {
      const payload = JSON.parse(text);
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      alert(`Imported ${result.imported || 0} questions`);
      fetchQuestions();
    } catch (err) {
      alert('Invalid JSON file');
    } finally {
      setImportLoading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const filteredQuestions = questions.filter((q) =>
    q.question.toLowerCase().includes(search.toLowerCase()) ||
    q.category.toLowerCase().includes(search.toLowerCase())
  );

  if (!isAdmin) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-12 w-12 mx-auto text-red-500 mb-4" />
          <h1 className="text-xl font-bold">Admin Access Required</h1>
          <p className="text-[var(--muted)]">You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
          <Shield className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-[var(--muted)]">Manage questions, users, and analytics</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {(['stats', 'questions', 'import'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === tab ? 'bg-emerald-600 text-white' : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--hover)]'}`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'stats' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={BookOpen} label="Total Questions" value={stats?.totalQuestions ?? '-'} />
          <StatCard icon={Users} label="Total Students" value={stats?.totalUsers ?? '-'} />
          <StatCard icon={Award} label="Total Quizzes" value={stats?.totalQuizzes ?? '-'} />
          <StatCard icon={LayoutDashboard} label="Avg Score" value={stats?.avgPercentage ? `${stats.avgPercentage}%` : '-'} />
        </div>
      )}

      {activeTab === 'questions' && (
        <div className="space-y-6">
          <form onSubmit={saveQuestion} className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-lg">{form.id ? 'Edit Question' : 'Add Question'}</h2>
            <textarea
              required
              placeholder="Question text"
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              className="w-full p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] focus:border-emerald-500 outline-none min-h-[80px]"
            />
            <div className="grid sm:grid-cols-2 gap-3">
              {form.options.map((opt, i) => (
                <input
                  key={i}
                  required
                  placeholder={`Option ${String.fromCharCode(65 + i)}`}
                  value={opt}
                  onChange={(e) => {
                    const opts = [...form.options];
                    opts[i] = e.target.value;
                    setForm({ ...form, options: opts });
                  }}
                  className="w-full p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] focus:border-emerald-500 outline-none"
                />
              ))}
            </div>
            <input
              required
              placeholder="Correct answer (must match one option exactly)"
              value={form.correct_answer}
              onChange={(e) => setForm({ ...form, correct_answer: e.target.value })}
              className="w-full p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] focus:border-emerald-500 outline-none"
            />
            <textarea
              required
              placeholder="Explanation"
              value={form.explanation}
              onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              className="w-full p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] focus:border-emerald-500 outline-none min-h-[80px]"
            />
            <div className="flex gap-3">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] outline-none"
              >
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] outline-none"
              >
                {['Easy', 'Medium', 'Hard'].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition">
                {form.id ? 'Update' : 'Add'} Question
              </button>
              {form.id && (
                <button type="button" onClick={resetForm} className="px-6 py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--hover)] transition">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
              <input
                type="text"
                placeholder="Search questions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] outline-none focus:border-emerald-500"
              />
            </div>
            {loading ? (
              <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-emerald-600" /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-[var(--muted)] border-b border-[var(--border)]">
                    <tr>
                      <th className="text-left py-2">Question</th>
                      <th className="text-left py-2">Category</th>
                      <th className="text-left py-2">Difficulty</th>
                      <th className="text-right py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {filteredQuestions.map((q) => (
                      <tr key={q.id}>
                        <td className="py-3 pr-4 max-w-md truncate">{q.question}</td>
                        <td className="py-3 pr-4">{q.category}</td>
                        <td className="py-3 pr-4">{q.difficulty}</td>
                        <td className="py-3 text-right">
                          <button onClick={() => editQuestion(q)} className="p-1.5 rounded-lg hover:bg-[var(--hover)] text-emerald-600 mr-1"><Edit2 className="h-4 w-4" /></button>
                          <button onClick={() => deleteQuestion(q.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600"><Trash2 className="h-4 w-4" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'import' && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-8 text-center">
          <Upload className="h-12 w-12 mx-auto text-emerald-600 mb-4" />
          <h2 className="text-xl font-bold mb-2">Bulk Import Questions</h2>
          <p className="text-[var(--muted)] mb-6 max-w-md mx-auto">Upload a JSON file containing an array of questions. Each question must include question, options (array), correctAnswer, explanation, category, and difficulty.</p>
          <label className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition cursor-pointer">
            <Plus className="h-4 w-4" />
            {importLoading ? 'Importing...' : 'Choose JSON File'}
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleBulkImport} />
          </label>
          <p className="mt-4 text-xs text-[var(--muted)]">Example format matches public/seed-questions.json</p>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 flex items-center gap-4">
      <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-[var(--muted)]">{label}</p>
      </div>
    </div>
  );
}
