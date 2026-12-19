export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { email } = req.body || {};
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false });
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || 'Wrapped Brawl Stars <onboarding@resend.dev>',
      to: [email],
      subject: 'Wrapped Brawl Stars 2026',
      text: 'End of the demo ! thanks for testing it !'
    })
  });
  res.status(r.ok ? 200 : 502).json({ ok: r.ok });
}
