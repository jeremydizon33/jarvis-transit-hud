import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { url } = req.query;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'Missing url parameter' });
  }

  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'JARVIS-Transit-HUD/1.0' },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: `Upstream: ${response.statusText}` });
    }

    const text = await response.text();

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=30');
    return res.status(200).send(text);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Fetch failed' });
  }
}
