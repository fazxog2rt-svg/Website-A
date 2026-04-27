import { kv } from '@vercel/kv';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const keys = await kv.keys('session:*');
    const sessions = [];
    for (const key of keys) {
      const sessionData = await kv.get(key);
      if (sessionData) sessions.push({ sessionId: sessionData.sessionId, firstSeen: sessionData.firstSeen, lastUpdate: sessionData.lastUpdate, eventCount: sessionData.totalEvents || sessionData.events.length });
    }
    sessions.sort((a, b) => b.lastUpdate - a.lastUpdate);
    return res.status(200).json(sessions);
  } catch (error) { return res.status(500).json({ error: error.message }); }
}