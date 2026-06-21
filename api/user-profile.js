import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) return res.status(401).json({ error: 'Invalid token' });
    const userId = userData.user.id;

    if (req.method === 'GET') {
      const { data, error } = await supabase.from('user_profiles').select('*').eq('id', userId).single();
      if (error && error.code !== 'PGRST116') throw error;
      if (!data) {
        const { data: created, error: createErr } = await supabase
          .from('user_profiles')
          .insert({
            id: userId,
            display_name: userData.user.user_metadata?.full_name || userData.user.email?.split('@')[0] || 'Student',
            total_xp: 0,
            level: 1,
            streak: 0,
            longest_streak: 0,
            quizzes_taken: 0,
            total_correct: 0,
            total_answered: 0,
          })
          .select()
          .single();
        if (createErr) throw createErr;
        return res.status(200).json(created);
      }
      return res.status(200).json(data);
    }

    if (req.method === 'PUT') {
      const { display_name } = req.body;
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ display_name, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
