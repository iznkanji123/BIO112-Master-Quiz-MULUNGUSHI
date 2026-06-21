import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, Loader2, BookX } from 'lucide-react';
import supabase from '../lib/supabase';
import QuestionCard from '../components/QuestionCard';

interface Question {
  id: number;
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  category: string;
  difficulty: string;
}

export default function Review() {
  const [params] = useSearchParams();
  const type = params.get('type') || 'bookmarks';
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;
      if (!token) { setLoading(false); return; }

      try {
        if (type === 'bookmarks') {
          const res = await fetch('/api/bookmarks', { headers: { Authorization: `Bearer ${token}` } });
          const data = await res.json();
          setQuestions(data.map((b: any) => b.questions).filter(Boolean));
        } else if (type === 'incorrect') {
          const res = await fetch('/api/quiz-results', { headers: { Authorization: `Bearer ${token}` } });
          const data = await res.json();
          const incorrectIds: number[] = [];
          (data.results || []).forEach((r: any) => {
            (r.answers || []).forEach((a: any) => {
              if (!a.correct && !incorrectIds.includes(a.question_id)) incorrectIds.push(a.question_id);
            });
          });
          if (incorrectIds.length) {
            const qRes = await fetch(`/api/questions?question_ids=${incorrectIds.join(',')}`);
            setQuestions(await qRes.json());
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [type]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
          <Bookmark className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{type === 'bookmarks' ? 'Bookmarked Questions' : 'Incorrect Answers'}</h1>
          <p className="text-[var(--muted)]">{questions.length} question(s) to review</p>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="text-center py-20 bg-[var(--card)] border border-[var(--border)] rounded-2xl">
          <BookX className="h-12 w-12 mx-auto text-[var(--muted)] mb-4" />
          <p className="text-lg font-medium">No questions found</p>
          <p className="text-sm text-[var(--muted)]">Complete quizzes to build your review list.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {questions.map((q, i) => (
            <QuestionCard
              key={q.id}
              question={q}
              selected={null}
              showResult={true}
              onSelect={() => {}}
              index={i}
              total={questions.length}
            />
          ))}
        </div>
      )}
    </div>
  );
}
