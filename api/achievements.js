import supabase from './db-client.js';

const BADGES = {
  first_quiz: { title: 'First Steps', description: 'Completed your first quiz' },
  streak_3: { title: 'On Fire', description: '3-day study streak' },
  streak_7: { title: 'Week Warrior', description: '7-day study streak' },
  perfect_10: { title: 'Perfectionist', description: '10 correct answers in a row' },
  master_1000: { title: 'Bio Scholar', description: 'Earned 1000 XP' },
  speed_demon: { title: 'Speed Demon', description: 'Finished an exam in under 30 minutes' },
};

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
      const { data, error } = await supabase.from('achievements').select('*').eq('user_id', userId).order('awarded_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      const { badge } = req.body;
      if (!BADGES[badge]) return res.status(400).json({ error: 'Unknown badge' });
      const { data: existing } = await supabase.from('achievements').select('id').eq('user_id', userId).eq('badge', badge).single();
      if (existing) return res.status(200).json({ alreadyExists: true });

      const { data, error } = await supabase.from('achievements').insert({
        user_id: userId,
        badge,
        title: BADGES[badge].title,
        description: BADGES[badge].description,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
