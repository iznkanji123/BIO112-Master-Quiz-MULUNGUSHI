import supabase from './db-client.js';

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const getUser = async () => {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) return null;
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data.user) return null;
      return data.user;
    };

    if (req.method === 'GET') {
      const { category, search, difficulty, limit = '50', mode, question_ids } = req.query;
      let query = supabase.from('questions').select('*');

      if (category && category !== 'all') query = query.eq('category', category);
      if (difficulty && difficulty !== 'all') query = query.eq('difficulty', difficulty);
      if (search) query = query.ilike('question', `%${search}%`);
      if (question_ids) {
        const ids = question_ids.split(',').map(Number).filter(Boolean);
        if (ids.length) query = query.in('id', ids);
      }

      const { data, error } = await query;
      if (error) throw error;

      let questions = data || [];
      if (mode === 'random' || mode === 'practice' || mode === 'exam') {
        questions = shuffle(questions);
      }
      const take = mode === 'exam' ? 50 : parseInt(limit, 10);
      questions = questions.slice(0, take);

      return res.status(200).json(questions);
    }

    const user = await getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const adminCheck = await supabase.from('admin_users').select('id').eq('user_id', user.id).single();
    if (!adminCheck.data) return res.status(403).json({ error: 'Forbidden' });

    if (req.method === 'POST') {
      const payload = req.body;
      if (Array.isArray(payload)) {
        const rows = payload.map((q) => ({
          question: q.question,
          options: q.options,
          correct_answer: q.correctAnswer || q.correct_answer,
          explanation: q.explanation,
          category: q.category,
          difficulty: q.difficulty || 'Medium',
        }));
        const { data, error } = await supabase.from('questions').insert(rows).select();
        if (error) throw error;
        return res.status(201).json({ imported: data.length, data });
      }
      const { data, error } = await supabase.from('questions').insert({
        question: payload.question,
        options: payload.options,
        correct_answer: payload.correctAnswer || payload.correct_answer,
        explanation: payload.explanation,
        category: payload.category,
        difficulty: payload.difficulty || 'Medium',
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, ...updates } = req.body;
      if (updates.correctAnswer) {
        updates.correct_answer = updates.correctAnswer;
        delete updates.correctAnswer;
      }
      const { data, error } = await supabase.from('questions').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      const { error } = await supabase.from('questions').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
