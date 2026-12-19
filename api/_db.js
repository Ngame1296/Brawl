// Petite base Redis (Upstash) appelée par son API REST, sans dépendance.
// Les variables sont créées automatiquement par l'intégration Upstash de Vercel.
const url = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const dbReady = () => Boolean(url() && token());

export async function cmd(args) {
  const r = await fetch(url(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args)
  });
  if (!r.ok) throw new Error('db ' + r.status);
  return (await r.json()).result;
}
