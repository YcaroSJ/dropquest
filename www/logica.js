// Contas do DropQuest. Tudo em centavos.
export const brl = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function cents(t) {
  t = t.replace(/[R$\s]/g, '');
  if (!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(t)) return NaN;
  return Math.round(parseFloat(t.replace(/\./g, '').replace(',', '.')) * 100);
}

// divide por peso; os centavos que sobram vão para os primeiros
export function split(total, weights) {
  const ids = Object.keys(weights), W = ids.reduce((a, i) => a + weights[i], 0), o = {};
  let left = total;
  for (const i of ids) { o[i] = Math.floor(total * weights[i] / W); left -= o[i]; }
  for (let k = 0; left > 0; k++, left--) o[ids[k % ids.length]]++;
  return o;
}

// saldo de cada um: positivo tem a receber, negativo tem a pagar
export function balances({ boss, pay, exp }) {
  const b = {}, add = (i, v) => b[i] = (b[i] || 0) + v;
  for (const p of pay) if (p.s === 'ok') { add(p.user_id, p.v); add(boss, -p.v); }
  for (const e of exp) {
    add(e.who, e.v);
    for (const [i, v] of Object.entries(split(e.v, e.parts))) add(i, -v);
  }
  return b;
}

// menor devedor paga maior credor até zerar
export function settle(saldo) {
  const b = Object.entries(saldo).map(([i, v]) => ({ i, v })), moves = [];
  while (b.length) {
    b.sort((x, y) => x.v - y.v);
    const lo = b[0], hi = b[b.length - 1], v = Math.min(-lo.v, hi.v);
    if (v <= 0) break;
    lo.v += v; hi.v -= v;
    moves.push([lo.i, hi.i, v]);
  }
  return moves;
}

// devolve a chave no formato do Banco Central, ou null se for inválida
export function pixKey(type, k) {
  k = k.trim();
  const d = k.replace(/\D/g, '');
  if (type === 'cpf') return d.length === 11 || d.length === 14 ? d : null;
  if (type === 'tel') return /^(55)?\d{2}9\d{8}$/.test(d) ? '+' + (d.length === 13 ? d : '55' + d) : null;
  if (type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k) && k.length <= 77 ? k.toLowerCase() : null;
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(k) ? k.toLowerCase() : null;
}

export const plain = (t, n) => t.normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').trim().slice(0, n).trim().toUpperCase();

export function crc16(s) {
  let c = 0xffff;
  for (const ch of s) {
    c ^= ch.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) c = (c & 0x8000 ? c << 1 ^ 0x1021 : c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, '0');
}

// Pix copia e cola (BR Code estático) com valor
export function pixCode({ key, name, city, v }) {
  const f = (id, t) => id + String(t.length).padStart(2, '0') + t;
  const s = f('00', '01') + f('26', f('00', 'br.gov.bcb.pix') + f('01', key)) + f('52', '0000') + f('53', '986') +
    f('54', (v / 100).toFixed(2)) + f('58', 'BR') + f('59', plain(name, 25)) + f('60', plain(city, 15)) + f('62', f('05', '***')) + '6304';
  return s + crc16(s);
}

// localização: distância em metros, rumo em graus (0 = norte) e textos
const rad = g => g * Math.PI / 180;
export function dist(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function rumo(a, b) {
  const y = Math.sin(rad(b.lng - a.lng)) * Math.cos(rad(b.lat)), x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lng - a.lng));
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}
export const ponto = g => ['ao norte', 'a nordeste', 'a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste'][Math.round(g / 45) % 8];
export const metros = d => d < 1000 ? `${Math.max(10, Math.round(d / 10) * 10)} m` : `${(d / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km`;

// período do filtro de eventos, em AAAA-MM-DD; fim de semana vai de sexta a domingo
export function periodo(f, hoje) {
  const mais = n => new Date(Date.parse(hoje + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10), ate = (7 - new Date(hoje + 'T12:00Z').getUTCDay()) % 7;
  return f === 'hoje' ? [hoje, hoje] : f === 'fds' ? [mais(Math.max(0, ate - 2)), mais(ate)] : f === 'mes' ? [hoje, mais(30)] : [hoje, '9999'];
}
