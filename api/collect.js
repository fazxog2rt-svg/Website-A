import { put } from '@vercel/blob';
import { kv } from '@vercel/kv';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { sessionId, events, fingerprint } = req.body;
    if (!sessionId || !events) return res.status(400).json({ error: 'Invalid payload' });
    let sessionData = await kv.get(`session:${sessionId}`);
    if (!sessionData) sessionData = { sessionId, fingerprint: fingerprint || {}, firstSeen: Date.now(), events: [] };
    sessionData.events.push(...events);
    sessionData.lastUpdate = Date.now();
    sessionData.totalEvents = sessionData.events.length;
    await kv.set(`session:${sessionId}`, sessionData, { ex: 604800 });
    await put(`sessions/${sessionId}.json`, JSON.stringify(sessionData), { access: 'public' });
    return res.status(200).json({ status: 'ok' });
  } catch (error) { return res.status(500).json({ error: error.message }); }
}