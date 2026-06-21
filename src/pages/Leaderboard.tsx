import { useEffect, useState } from 'react';
import { Trophy, Medal, Loader2, Calendar, Crown } from 'lucide-react';

export default function Leaderboard() {
  const [type, setType] = useState<'all-time' | 'weekly'>('all-time');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/leaderboard?type=${type}`);
        setData(await res.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [type]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center justify-center gap-2">
          <Trophy className="h-8 w-8 text-emerald-600" /> Leaderboard
        </h1>
        <p className="text-[var(--muted)]">See how you rank among fellow biology students</p>
      </div>

      <div className="flex justify-center mb-8">
        <div className="inline-flex p-1 rounded-xl bg-[var(--card)] border border-[var(--border)]">
          <button
            onClick={() => setType('all-time')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${type === 'all-time' ? 'bg-emerald-600 text-white' : 'text-[var(--muted)] hover:bg-[var(--hover)]'}`}
          >
            All-Time
          </button>
          <button
            onClick={() => setType('weekly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${type === 'weekly' ? 'bg-emerald-600 text-white' : 'text-[var(--muted)] hover:bg-[var(--hover)]'}`}
          >
            Weekly
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-[var(--border)] text-xs font-semibold uppercase text-[var(--muted)]">
            <div className="col-span-2 text-center">Rank</div>
            <div className="col-span-6">Student</div>
            <div className="col-span-2 text-center">{type === 'all-time' ? 'XP' : 'Score'}</div>
            <div className="col-span-2 text-center">{type === 'all-time' ? 'Level' : 'Quiz'}</div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {data.map((entry, i) => {
              const rank = i + 1;
              const name = type === 'all-time'
                ? entry.display_name || 'Anonymous'
                : entry.user_profiles?.display_name || 'Anonymous';
              const score = type === 'all-time' ? entry.total_xp : entry.percentage;
              const meta = type === 'all-time' ? entry.level : `${entry.score}/${entry.total}`;
              return (
                <div key={i} className={`grid grid-cols-12 gap-4 p-4 items-center ${rank <= 3 ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''}`}>
                  <div className="col-span-2 text-center">
                    {rank === 1 ? <Crown className="h-5 w-5 mx-auto text-amber-500" />
                      : rank === 2 ? <Medal className="h-5 w-5 mx-auto text-slate-400" />
                      : rank === 3 ? <Medal className="h-5 w-5 mx-auto text-amber-700" />
                      : <span className="text-sm text-[var(--muted)]">#{rank}</span>}
                  </div>
                  <div className="col-span-6 font-medium truncate">{name}</div>
                  <div className="col-span-2 text-center font-bold text-emerald-600">{score}</div>
                  <div className="col-span-2 text-center text-sm text-[var(--muted)]">{meta}</div>
                </div>
              );
            })}
            {data.length === 0 && (
              <div className="p-12 text-center text-[var(--muted)]">
                <Calendar className="h-10 w-10 mx-auto mb-3" />
                <p>No leaderboard data yet. Be the first to take a quiz!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
