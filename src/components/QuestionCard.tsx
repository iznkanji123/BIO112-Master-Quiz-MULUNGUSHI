import { CheckCircle2, XCircle } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  category: string;
  difficulty: string;
}

interface Props {
  question: Question;
  selected: string | null;
  showResult: boolean;
  onSelect: (option: string) => void;
  index: number;
  total: number;
}

export default function QuestionCard({ question, selected, showResult, onSelect, index, total }: Props) {
  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-sm p-6 md:p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 px-2.5 py-1 rounded-full">
          {question.category}
        </span>
        <span className="text-sm text-[var(--muted)]">Question {index + 1} of {total}</span>
      </div>

      <h2 className="text-lg md:text-xl font-semibold mb-6 leading-relaxed">{question.question}</h2>

      <div className="space-y-3">
        {question.options.map((option, i) => {
          const isSelected = selected === option;
          const isCorrect = option === question.correct_answer;
          const showCorrect = showResult && isCorrect;
          const showWrong = showResult && isSelected && !isCorrect;

          return (
            <button
              key={i}
              onClick={() => !showResult && onSelect(option)}
              disabled={showResult}
              className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                showCorrect
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                  : showWrong
                  ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                  : isSelected
                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10'
                  : 'border-[var(--border)] hover:border-emerald-300 hover:bg-[var(--hover)]'
              }`}
            >
              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg font-bold text-sm bg-[var(--bg)] border border-[var(--border)]">
                {optionLabels[i]}
              </span>
              <span className="flex-1">{option}</span>
              {showCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
              {showWrong && <XCircle className="h-5 w-5 text-red-600" />}
            </button>
          );
        })}
      </div>

      {showResult && (
        <div className="mt-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
          <p className="font-semibold text-emerald-800 dark:text-emerald-200 mb-1">Explanation</p>
          <p className="text-[var(--muted)]">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}
