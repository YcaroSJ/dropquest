// No painel do Supabase vai em um arquivo só: www/ler.js (sem os export) + este, sem o import.
// Recebe o link de um evento e devolve nome, data e local. Só para quem entrou no app e só nos sites aceitos por ler.js.
import { link, origem, ler } from '../../../www/ler.js';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info' };
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: CORS });

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const eu = await fetch(Deno.env.get('SUPABASE_URL') + '/auth/v1/user', { headers: { Authorization: req.headers.get('Authorization') || '', apikey: req.headers.get('apikey') || '' } });
  if (!eu.ok) return json({ erro: 'Entre na sua conta primeiro' }, 401);
  let l = link((await req.json().catch(() => ({}))).url);
  if (!l) return json({ erro: 'Esse link não é de um evento que eu consiga ler' }, 400);
  try {
    for (let salto = 0; salto < 3; salto++) {
      const r: Response = await fetch(origem(l), { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; agenda-bot/1.0)' }, signal: AbortSignal.timeout(12000) });
      if (r.status >= 300 && r.status < 400) { // só segue para outro link de evento aceito
        l = link(new URL(r.headers.get('location') || '', origem(l)).href); if (!l) break; continue;
      }
      if (!r.ok) break;
      return json(ler(l, await r.text()));
    }
  } catch (e) { console.error(e); }
  return json({ erro: 'Não consegui ler esse evento. Preencha o rolê à mão' }, 422);
});
