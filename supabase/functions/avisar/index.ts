// GET devolve a chave pública dos avisos. POST (só o banco chama, com o segredo dele) envia o aviso aos celulares.
// O par de chaves nasce aqui na primeira chamada e fica numa tabela que só o servidor lê.
import webpush from 'npm:web-push@3.6.7';
const BASE = Deno.env.get('SUPABASE_URL') + '/rest/v1/', KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info' };
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: CORS });
async function db(path: string, method = 'GET', body?: unknown) {
  const r = await fetch(BASE + path, { method, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`banco ${r.status} ${await r.text()}`);
  return method === 'GET' ? r.json() : null;
}
async function segredos() {
  let [s] = await db('segredos?select=*');
  if (!s.publica) { const k = webpush.generateVAPIDKeys(); await db('segredos?publica=is.null', 'PATCH', { publica: k.publicKey, privada: k.privateKey }); [s] = await db('segredos?select=*'); }
  return s;
}
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const s = await segredos();
    if (req.method === 'GET') return json({ publica: s.publica });
    if (req.headers.get('x-gancho') !== s.gancho) return json({ erro: 'negado' }, 401);
    const { para, ...aviso } = await req.json();
    if (!para?.length) return json({ enviados: 0 });
    const subs = await db(`push_subs?select=*&user_id=in.(${para.join(',')})&mudos=not.cs.{${aviso.tela}}`);
    const r = await Promise.all(subs.map(async (x: { endpoint: string; p256dh: string; auth: string }) => {
      try {
        const d = webpush.generateRequestDetails({ endpoint: x.endpoint, keys: { p256dh: x.p256dh, auth: x.auth } }, JSON.stringify(aviso), { TTL: 21600, urgency: 'high', vapidDetails: { subject: 'https://ycarosj.github.io/dropquest/', publicKey: s.publica, privateKey: s.privada } });
        const e = await fetch(d.endpoint, { method: 'POST', headers: d.headers, body: d.body, redirect: 'error', signal: AbortSignal.timeout(10000) });
        if (e.status === 404 || e.status === 410) await db('push_subs?endpoint=eq.' + encodeURIComponent(x.endpoint), 'DELETE'); // celular desinstalou
        if (!e.ok) console.warn('recusado', e.status, await e.text()); return e.ok;
      } catch (e) { console.error(e); return false; }
    }));
    return json({ enviados: r.filter(Boolean).length, total: r.length });
  } catch (e) { console.error(e); return json({ erro: 'falhou' }, 500); }
});
