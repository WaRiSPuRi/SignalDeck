// /api/quote — proxies Twelve Data /quote with server-side key
// GET /api/quote?symbol=AAPL

export default async function handler(req, res) {
  const { symbol } = req.query;
  if (!symbol) {
    return res.status(400).json({ error: 'symbol required' });
  }
  const key = process.env.TWELVE_DATA_KEY;
  if (!key) {
    return res.status(500).json({ error: 'TWELVE_DATA_KEY not configured' });
  }

  try {
    const url = `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(symbol)}&apikey=${key}`;
    const r = await fetch(url);
    const data = await r.json();
    if (data.status === 'error') {
      return res.status(400).json({ error: data.message || 'twelve data error' });
    }
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({
      symbol: data.symbol,
      name: data.name,
      price: parseFloat(data.close),
      change: parseFloat(data.change),
      pctChange: parseFloat(data.percent_change)
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
