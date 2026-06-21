import { Award, Star, Zap, Flame, Target, Trophy } from 'lucide-react';

const icons: Record<string, React.ElementType> = {
  first_quiz: Award,
  streak: Flame,
  perfect: Star,
  scholar: Target,
  master: Trophy,
  speed: Zap,
};

interface Props {
  badge: string;
  title: string;
  description: string;
}

export default function AchievementBadge({ badge, title, description }: Props) {
  const Icon = icons[badge] || Award;
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]">
      <div className="p-2.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="font-semibold text-sm">{title}</p>
        <p className="text-xs text-[var(--muted)]">{description}</p>
      </div>
    </div>
  );
}
