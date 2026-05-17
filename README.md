# SignalDeck v0.2

Trade signal terminal — multi-timeframe technicals + news sentiment + AI synthesis. Now with server-side API keys via Vercel env vars (no more keys in the browser).

## Project structure

```
signaldeck/
├── public/
│   └── index.html          # Frontend (served as static)
├── api/
│   ├── quote.js            # /api/quote
│   ├── time_series.js      # /api/time_series
│   ├── news.js             # /api/news
│   └── synthesize.js       # /api/synthesize
├── vercel.json             # Routing config
├── package.json
├── .env.example            # Template — copy to .env.local for local dev
└── .gitignore
```

The Vercel deploys this as a static frontend + 4 serverless functions automatically.

## Setup — Vercel

1. Push this folder to a GitHub repo
2. In Vercel: New Project → import the repo
3. **Settings → Environment Variables** — add these:
   - `TWELVE_DATA_KEY` (required) — https://twelvedata.com (800 req/day free)
   - `MARKETAUX_KEY` (optional) — https://www.marketaux.com (100 req/day free)
   - `GROQ_KEY` (optional but recommended) — https://console.groq.com (free tier)
4. Deploy. Re-deploy if you add keys later.

The env-status bar at the top of the app shows green dots for which keys are configured.

## Setup — local dev

```bash
npm i -g vercel
cp .env.example .env.local
# paste your keys into .env.local
vercel dev
```

Then open the URL it prints (usually http://localhost:3000).

## Why this is more secure than v0.1

- Keys live only on Vercel's servers, never in your browser, your repo, or your build output
- DevTools network inspector shows requests to `/api/quote?symbol=AAPL`, not to Twelve Data with the key in the URL
- Rotating a key is one click in the Vercel dashboard — no code redeploy needed (just redeploy to pick it up)
- If you share the URL publicly, anyone using it eats *your* free-tier quota — see the abuse note below

## Abuse / cost protection

Since strangers can technically hit your `/api/*` routes once deployed, consider:
- **Vercel password protection** — Settings → Deployment Protection → Password (Hobby plan has this)
- **Domain allowlist** — leave the project on `*.vercel.app` and don't share the URL publicly
- **Rate limiting** — for v3 we can add Vercel KV or Upstash Redis to throttle per-IP

For your personal use the free tiers handle abuse decently (Twelve Data 8 req/min, Groq 30 req/min) — they'll error before bankrupting anyone.

## Pine Script (unchanged)

`signaldeck.pine` from v0.1 still works — same indicator, no deployment changes. Drop it into TradingView Pine Editor.

## A note on accuracy

Not financial advice. Signals are decision support, not predictions. Always cross-check before trading.
