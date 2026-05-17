// /api/news — proxies Marketaux news with server-side key
// GET /api/news?symbol=AAPL

export default async function handler(req, res) {
  const { symbol } = req.query;
  if (!symbol) {
    return res.status(400).json({ error: 'symbol required' });
  }
  const key = process.env.MARKETAUX_KEY;
  if (!key) {
    // News is optional — return empty rather than failing
    return res.status(200).json({ news: [], note: 'MARKETAUX_KEY not configured' });
  }

  try {
    // Marketaux uses base ticker, no exchange suffix
    const querySymbol = String(symbol).split('.')[0];
    const url = `https://api.marketaux.com/v1/news/all?symbols=${encodeURIComponent(querySymbol)}&filter_entities=true&language=en&limit=10&api_token=${key}`;
    const r = await fetch(url);
    const data = await r.json();
    if (!data.data) {
      return res.status(200).json({ news: [] });
    }
    const news = data.data.map(a => ({
      title: a.title,
      description: a.description,
      source: a.source,
      published: a.published_at,
      url: a.url,
      sentiment: a.entities && a.entities[0] ? a.entities[0].sentiment_score : 0
    }));
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ news });
  } catch (e) {
    return res.status(500).json({ error: e.message, news: [] });
  }
}
