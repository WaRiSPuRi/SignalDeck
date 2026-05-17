// /api/time_series — proxies Twelve Data /time_series
// GET /api/time_series?symbol=AAPL&interval=1h&outputsize=200

export default async function handler(req, res) {
  const { symbol, interval = '1day', outputsize = '200' } = req.query;
  if (!symbol) {
    return res.status(400).json({ error: 'symbol required' });
  }
  const key = process.env.TWELVE_DATA_KEY;
  if (!key) {
    return res.status(500).json({ error: 'TWELVE_DATA_KEY not configured' });
  }

  try {
    const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}&outputsize=${encodeURIComponent(outputsize)}&apikey=${key}`;
    const r = await fetch(url);
    const data = await r.json();
    if (data.status === 'error') {
      return res.status(400).json({ error: data.message || 'twelve data error' });
    }
    if (!data.values || !Array.isArray(data.values)) {
      return res.status(400).json({ error: 'no time series data' });
    }
    // Reverse to chronological order
    const candles = data.values.reverse().map(v => ({
      t: v.datetime,
      o: parseFloat(v.open),
      h: parseFloat(v.high),
      l: parseFloat(v.low),
      c: parseFloat(v.close),
      v: parseFloat(v.volume || 0)
    }));
    // Cache intraday for 60s, daily for 5min
    const cacheTime = interval === '1day' ? 300 : 60;
    res.setHeader('Cache-Control', `s-maxage=${cacheTime}, stale-while-revalidate=${cacheTime * 2}`);
    return res.status(200).json({ candles });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
