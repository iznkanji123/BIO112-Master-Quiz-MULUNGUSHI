import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) return res.status(401).json({ error: 'Invalid token' });
    const userId = userData.user.id;

    if (req.method === 'GET') {
      const { limit = '50' } = req.query;
      const { data, error } = await supabase
        .from('quiz_results')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(parseInt(limit, 10));
      if (error) throw error;

      const statsRes = await supabase.from('user_profiles').select('*').eq('id', userId).single();
      const profile = statsRes.data || { total_xp: 0, level: 1, streak: 0, quizzes_taken: 0, total_correct: 0, total_answered: 0 };

      return res.status(200).json({ results: data || [], profile });
    }

    if (req.method === 'POST') {
      const { mode, category, score, total, percentage, time_taken, xp_earned, answers } = req.body;
      const { data, error } = await supabase
        .from('quiz_results')
        .insert({
          user_id: userId,
          mode,
          category: category || 'all',
          score,
          total,
          percentage,
          time_taken,
          xp_earned,
          answers,
        })
        .select()
        .single();
      if (error) throw error;

      const { data: profile } = await supabase.from('user_profiles').select('*').eq('id', userId).single();
      if (profile) {
        const today = new Date().toISOString().split('T')[0];
        const lastQuiz = profile.last_quiz_date;
        let streak = profile.streak || 0;
        if (lastQuiz) {
          const last = new Date(lastQuiz).toISOString().split('T')[0];
          const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
          if (last === today) {
            // same day, keep streak
          } else if (last === yesterday) {
            streak += 1;
          } else {
            streak = 1;
          }
        } else {
          streak = 1;
        }
        const newXp = (profile.total_xp || 0) + xp_earned;
        const newLevel = Math.floor(newXp / 100) + 1;
        await supabase.from('user_profiles').update({
          total_xp: newXp,
          level: newLevel,
          streak,
          longest_streak: Math.max(streak, profile.longest_streak || 0),
          quizzes_taken: (profile.quizzes_taken || 0) + 1,
          total_correct: (profile.total_correct || 0) + score,
          total_answered: (profile.total_answered || 0) + total,
          last_quiz_date: today,
          updated_at: new Date().toISOString(),
        }).eq('id', userId);
      }

      return res.status(201).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
