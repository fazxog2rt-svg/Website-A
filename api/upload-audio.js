import { put } from '@vercel/blob';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { sessionId, audio } = req.body;
    const base64Data = audio.split(',')[1];
    const buffer = Buffer.from(base64Data, 'base64');
    const blob = await put(`audio/${sessionId}_${Date.now()}.webm`, buffer, { access: 'public' });
    return res.status(200).json({ status: 'ok', url: blob.url });
  } catch (error) { return res.status(500).json({ error: error.message }); }
}