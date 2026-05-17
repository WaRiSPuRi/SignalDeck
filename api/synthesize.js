// /api/synthesize — proxies Groq chat completion with server-side key
// POST /api/synthesize  body: { prompt: string }

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST only' });
  }
  const key = process.env.GROQ_KEY;
  if (!key) {
    return res.status(200).json({ available: false, note: 'GROQ_KEY not configured' });
  }

  try {
    const { prompt } = req.body || {};
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'prompt required' });
    }
    // Length guard — prevent excessive cost / abuse
    if (prompt.length > 12000) {
      return res.status(400).json({ error: 'prompt too long' });
    }

    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 1200,
        response_format: { type: 'json_object' }
      })
    });
    const data = await r.json();
    if (!data.choices || !data.choices[0]) {
      return res.status(500).json({ error: 'no LLM response', details: data });
    }
    let parsed;
    try {
      parsed = JSON.parse(data.choices[0].message.content);
    } catch (e) {
      return res.status(500).json({ error: 'LLM returned invalid JSON' });
    }
    return res.status(200).json({ available: true, synthesis: parsed });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
