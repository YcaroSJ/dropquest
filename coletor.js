// Roda todo dia no GitHub: junta os eventos de Goiânia em www/eventos.json.
// Só fontes com API aberta (Zig) ou cujos termos não proíbem leitura automática (Sympla e Bilheteria Digital).
// Ficaram de fora porque os termos proíbem: Eventbrite, Shotgun, Meaple e Uhuu.
import { writeFileSync } from 'node:fs';
import { link, ler, zig, bileto, unir, simples } from './www/ler.js';

const NO_AR = 'https://ycarosj.github.io/dropquest/eventos.json', AULA = /curso|revisao|oficina|workshop|palestra|congresso|summit|certificacao|treinamento|programacao-neuro/, PERTO = ['goiania', 'aparecida de goiania', 'senador canedo', 'trindade'];
const espera = ms => new Promise(r => setTimeout(r, ms)), hoje = new Date().toLocaleDateString('sv', { timeZone: 'America/Sao_Paulo' });
async function baixa(u) {
  const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; agenda-bot/1.0)' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${r.status} em ${u}`); return r.text();
}
async function paginas(urls) { // três por vez, com pausa, para não pesar no site
  const out = [];
  for (let i = 0; i < urls.length; i += 3) {
    await Promise.all(urls.slice(i, i + 3).map(async u => { try { out.push(ler(link(u), await baixa(u))); } catch (e) { console.warn('pulei', u, e.message); } }));
    await espera(300);
  }
  if (urls.length && out.length < urls.length / 2) throw new Error(`só li ${out.length} de ${urls.length}`);
  return out;
}
const FONTES = {
  async Zig() { const j = JSON.parse(await baixa('https://zig.tickets/api/public/v1/events?state=GO&per_page=50')); return j.data.filter(e => !e.is_online).map(zig); },
  async Sympla() {
    const urls = new Set(), cartoes = [];
    for (const c of ['', '&cl=musica-e-balada', '&cl=teatro', '&cl=passeios-e-tours', '&cl=gastronomia']) {
      const lista = await baixa('https://www.sympla.com.br/eventos?city=goiania-go' + c); cartoes.push(...bileto(lista));
      for (const m of lista.matchAll(/https:\/\/www\.sympla\.com\.br\/evento\/([\w-]+)\/\d+/g)) if (!AULA.test(m[1])) urls.add(m[0]);
      await espera(400);
    }
    return [...await paginas([...urls]), ...cartoes];
  },
  async 'Bilheteria Digital'() {
    const urls = new Set([...(await baixa('https://www.bilheteriadigital.com/GO')).matchAll(/href="(\/[a-z0-9-]+-\d\d-de-[a-z]+)"/g)].map(m => 'https://www.bilheteriadigital.com' + m[1]));
    return paginas([...urls]);
  }
};
const antes = await fetch(NO_AR).then(r => r.ok ? r.json() : null).catch(() => null) || { events: [], sources: {} };
const partes = await Promise.all(Object.entries(FONTES).map(async ([s, f]) => {
  try { const l = await f(); if (!l.length) throw new Error('lista vazia'); console.log(s, l.length); return [s, l, hoje]; }
  catch (e) { console.warn(`::warning::${s} falhou (${e.message}); mantive a última lista`); return [s, antes.events.filter(x => x.s === s), antes.sources[s] || '']; }
}));
const events = unir(partes.flatMap(p => p[1]).filter(e => (e.e || e.d) >= hoje && (!('c' in e) || PERTO.includes(simples(e.c)))).map(({ c, ...e }) => e));
writeFileSync('www/eventos.json', JSON.stringify({ updated: new Date().toISOString(), sources: Object.fromEntries(partes.map(p => [p[0], p[2]])), events }));
console.log('total', events.length);
