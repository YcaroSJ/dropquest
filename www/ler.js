// Lê a página de um evento e devolve só os fatos: { n nome, d dia, t hora, e último dia, p local, u link, s fonte }.
// Usado pelo coletor diário (coletor.js) e pela função que lê links colados.
const FONTES = { 'www.sympla.com.br': ['Sympla', /^\/evento\/[\w-]+\/\d+\/?$/], 'www.bilheteriadigital.com': ['Bilheteria Digital', /^\/[a-z0-9-]+-\d\d-de-[a-z]+\/?$/], 'bileto.sympla.com.br': ['Sympla', /^\/event\/\d+\/?$/], 'zig.tickets': ['Zig', /^\/eventos?\/[\w-]+\/?$/] };
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
export const simples = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const texto = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&#(x?)([0-9a-f]+);/gi, (_, x, c) => String.fromCodePoint(parseInt(c, x ? 16 : 10))).replace(/&(amp|quot|lt|gt|nbsp|ordf|ordm);/g, (_, k) => ({ amp: '&', quot: '"', lt: '<', gt: '>', nbsp: ' ', ordf: 'ª', ordm: 'º' })[k]).replace(/\s+/g, ' ').trim();

// link de evento aceito → { url limpa, fonte }; qualquer outro → null
export function link(bruto) {
  let u; try { u = new URL(String(bruto).trim()); } catch { return null; }
  const host = { 'sympla.com.br': 'www.sympla.com.br', 'bilheteriadigital.com': 'www.bilheteriadigital.com' }[u.hostname] || u.hostname, f = Object.hasOwn(FONTES, host) && FONTES[host];
  return f && u.protocol === 'https:' && !u.port && f[1].test(u.pathname) ? { url: `https://${host}${u.pathname.replace(/\/$/, '')}`, s: f[0] } : null;
}
// endereço de onde baixar os dados do evento
export const origem = ({ url, s }) => s === 'Zig' ? 'https://zig.tickets/api/public/v1/events/' + url.split('/').pop() : url;

const fecha = e => {
  if (!e.n || !/^\d{4}-\d\d-\d\d$/.test(e.d)) throw new Error('Não achei nome e data nessa página');
  // festa que acaba de manhã não é evento de dois dias
  if (e.f && e.f < '12:00' && Date.parse(e.e) - Date.parse(e.d) <= 864e5) e.e = '';
  const { f, ...r } = e; e = r;
  return { ...e, n: e.n.slice(0, 120), p: (e.p || '').slice(0, 160), t: /^\d\d:\d\d$/.test(e.t) ? e.t : '', e: e.e > e.d ? e.e : '' };
};
export function zig(j) {
  const l = j.location || {}, cidade = l.city ? `${l.city} - ${l.state}` : '';
  return fecha({ n: texto(j.name), d: j.starts_at?.slice(0, 10), t: j.starts_at?.slice(11, 16), e: j.ends_at?.slice(0, 10), f: j.ends_at?.slice(11, 16), p: [l.name, l.formatted_address || cidade].filter(Boolean).join(', '), c: l.city || '', u: `https://zig.tickets/evento/${j.slug}`, s: 'Zig' });
}
export function sympla(html, url) {
  const j = JSON.parse(html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)?.[1] || 'null')?.props?.pageProps?.hydrationData?.eventHydration?.event;
  if (!j) throw new Error('Não consegui ler essa página do Sympla');
  const a = j.eventsAddress || {}, rua = [a.address, a.addressNum].filter(Boolean).join(', ');
  return fecha({ n: texto(j.name), d: j.startDate?.slice(0, 10), t: j.startDate?.slice(11, 16), e: j.endDate?.slice(0, 10), f: j.endDate?.slice(11, 16), p: texto([a.name, rua, a.city && `${a.city} - ${a.state}`].filter(Boolean).join(', ')), c: a.city || '', u: url, s: 'Sympla' });
}
// a área Bileto do Sympla não abre para leitura, mas o cartão da lista já traz nome, data e cidade
export function bileto(lista) {
  const out = [];
  for (const [c] of lista.matchAll(/<article[^>]*data-id="b-.*?<\/article>/gs)) {
    const u = c.match(/href="(https:\/\/bileto\.sympla\.com\.br\/event\/\d+)"/)?.[1], n = texto(c.match(/<h3.*?<\/h3>/s)?.[0] || ''), t = texto(c.replace(/<h3.*?<\/h3>/s, ''));
    const m = simples(t).match(/(\d{1,2})(?: ([a-z]{3}))?(?: (\d{4}))?(?: a (\d{1,2}) ([a-z]{3}) (\d{4}))?(?: · (\d\d)h(\d\d)?)?/), cidade = t.match(/(?:\dh(?:\d\d)?|\d{4}) ([^\d·]+) · ([A-Z]{2})(?=\s|$)/);
    if (!u || !m || !cidade) continue;
    const iso = (a, b, d) => MESES.includes(b) ? `${a}-${String(MESES.indexOf(b) + 1).padStart(2, '0')}-${d.padStart(2, '0')}` : '';
    try { out.push(fecha({ n, d: iso(m[3] || m[6], m[2] || m[5], m[1]), t: m[7] ? `${m[7]}:${m[8] || '00'}` : '', e: m[4] ? iso(m[6], m[5], m[4]) : '', p: `${cidade[1].trim()} - ${cidade[2]}`, c: cidade[1].trim(), u, s: 'Sympla' })); } catch {}
  }
  return out;
}
export function bilheteria(html, url, hoje = new Date()) {
  const pega = r => texto(html.match(r)?.[1] || ''), bloco = html.match(/<h3 class="textinfo">(.*?)<\/h3>/s)?.[1] || '';
  const dia = +pega(/<span class="data">(.*?)<\/span>/s), mes = MESES.indexOf(simples(pega(/<span class="mes">(.*?)<\/span>/s)).slice(0, 3));
  const [cidade, casa] = bloco.split(/<br\s*\/?>/).map(texto), quando = simples(texto(bloco)).match(/\b(dom|seg|ter|qua|qui|sex|sab)[a-z-]* as (\d\d:\d\d)/);
  if (!dia || mes < 0) throw new Error('Não achei a data nessa página');
  // a página não traz o ano: vale o próximo que cair no mesmo dia da semana
  const y = hoje.getFullYear(), ontem = hoje.getTime() - 864e5, ano = [y, y + 1, y + 2].find(a => { const d = new Date(a, mes, dia, 23); return d.getTime() >= ontem && (!quando || DIAS[d.getDay()] === quando[1]); });
  const nome = pega(/<meta property="og:title" content="([^"]*)"/).replace(/^Bilheteria Digital \| /, ''), rabo = ` - ${casa} ${cidade}`;
  return fecha({ n: nome.endsWith(rabo) ? nome.slice(0, -rabo.length) : nome, d: ano ? `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}` : '', t: quando?.[2] || '', e: '', p: [casa, cidade].filter(Boolean).join(', '), c: cidade?.replace(/ - [A-Z]{2}$/, '') || '', u: url, s: 'Bilheteria Digital' });
}
export const ler = ({ url, s }, corpo) => s === 'Zig' ? zig((j => j.data || j.event || j)(JSON.parse(corpo))) : s === 'Sympla' ? sympla(corpo, url) : bilheteria(corpo, url);

// o mesmo evento em dois sites aparece uma vez só: mesmo dia e a maior parte das palavras do nome iguais
const palavras = n => new Set(simples(n).match(/[a-z0-9]{3,}/g)?.filter(w => !['goiania', 'com', 'para', 'show', 'dos', 'das'].includes(w)) || []);
export function igual(a, b) {
  if (a.d !== b.d || a.s === b.s) return false;
  const x = palavras(a.n), y = palavras(b.n), comum = [...x].filter(w => y.has(w)).length;
  return comum > 0 && comum / Math.min(x.size, y.size) >= .7;
}
export const unir = l => l.reduce((o, e) => o.some(x => x.u === e.u || igual(x, e)) ? o : [...o, e], []).sort((a, b) => (a.d + a.t).localeCompare(b.d + b.t));
