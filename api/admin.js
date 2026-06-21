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

    const adminCheck = await supabase.from('admin_users').select('id').eq('user_id', userId).single();
    const isAdmin = !!adminCheck.data;

    if (req.method === 'GET') {
      const path = req.query.path || 'stats';
      if (path === 'check') return res.status(200).json({ isAdmin });
      if (!isAdmin) return res.status(403).json({ error: 'Forbidden' });

      const [{ count: totalQuestions }, { count: totalUsers }, { count: totalQuizzes }, quizStats] = await Promise.all([
        supabase.from('questions').select('*', { count: 'exact', head: true }),
        supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('quiz_results').select('*', { count: 'exact', head: true }),
        supabase.from('quiz_results').select('percentage'),
      ]);

      const avgPercentage = quizStats.data?.length
        ? (quizStats.data.reduce((a, b) => a + (b.percentage || 0), 0) / quizStats.data.length).toFixed(1)
        : 0;

      return res.status(200).json({
        totalQuestions,
        totalUsers,
        totalQuizzes,
        avgPercentage,
      });
    }

    if (req.method === 'POST') {
      if (!isAdmin) return res.status(403).json({ error: 'Forbidden' });
      const { action, target_user_id } = req.body;
      if (action === 'make-admin') {
        const { error } = await supabase.from('admin_users').insert({ user_id: target_user_id });
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }
      return res.status(400).json({ error: 'Unknown action' });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
