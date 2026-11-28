// Verifies the Cloudflare Turnstile token, then inserts the application into Supabase.
// Env vars (Vercel): TURNSTILE_SECRET, SUPABASE_URL, SUPABASE_KEY (publishable key).
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const { token, payload } = req.body || {};
  if (!token || !payload || typeof payload !== 'object') return res.status(400).json({ error: 'bad request' });
  try {
    const vr = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: process.env.TURNSTILE_SECRET,
        response: token,
        remoteip: (req.headers['x-forwarded-for'] || '').split(',')[0].trim(),
      }),
    });
    const v = await vr.json();
    if (!v.success) return res.status(403).json({ error: 'captcha' });
    const ir = await fetch(`${process.env.SUPABASE_URL}/rest/v1/volunteers`, {
      method: 'POST',
      headers: {
        apikey: process.env.SUPABASE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
    });
    if (!ir.ok) return res.status(502).json({ error: 'insert' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
