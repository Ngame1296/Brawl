import { timingSafeEqual } from 'node:crypto';
import { dbReady, cmd } from './_db.js';

function same(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return res.status(503).json({ ok: false, error: 'no_password' });
  const given = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!same(given, pass)) {
    await new Promise((r) => setTimeout(r, 600));
    return res.status(401).json({ ok: false });
  }
  if (!dbReady()) return res.status(503).json({ ok: false, error: 'no_db' });
  try {
    const raw = await cmd(['LRANGE', 'signups', '0', '499']);
        const rows = raw.map((s) => { 
        try { 
            const data = JSON.parse(s);
            // On s'assure que l'IP est bien là avant d'envoyer
            return { ...data, ip: data.ip || 'N/A' }; 
        } catch (e) { return null; } 
    }).filter(Boolean);
    res.status(200).json({ ok: true, rows });
  } catch (e) {
    res.status(502).json({ ok: false, error: 'db' });
  }
}
