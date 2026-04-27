import { kv } from '@vercel/kv';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  const { id } = req.query;
  try {
    const sessionData = await kv.get(`session:${id}`);
    if (!sessionData) return res.status(404).json({ error: 'Session not found' });
    return res.status(200).json(sessionData);
  } catch (error) { return res.status(500).json({ error: error.message }); }
}