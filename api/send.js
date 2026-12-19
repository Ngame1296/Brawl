import { dbReady, cmd } from './_db.js';

const clean = (v, n) => String(v || '').trim().slice(0, n);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const body = req.body || {};
  const email = clean(body.email, 80);
  const name = clean(body.name, 30);
  const supercellId = clean(body.supercellId, 80);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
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

  // Enregistre l'inscription pour la page admin (si la base est configurée).
  if (dbReady()) {
    try {
      await cmd(['LPUSH', 'signups', JSON.stringify({ name, email, supercellId, sent: r.ok, at: Date.now() })]);
    } catch (e) { /* l'envoi de l'email reste prioritaire */ }
  }

  res.status(r.ok ? 200 : 502).json({ ok: r.ok });
}
