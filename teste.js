import assert from 'node:assert/strict';
import { cents, split, balances, settle, pixKey, pixCode, crc16, dist, rumo, ponto, metros, periodo } from './www/logica.js';
import { link, bileto, bilheteria, unir } from './www/ler.js';

assert.equal(cents('1.200,50'), 120050); assert.equal(cents('1.200'), 120000); assert.equal(cents('R$ 0,1'), 10);
for (const t of ['12a', '', '1.20', '-5', '1,234']) assert.ok(Number.isNaN(cents(t)), t);
assert.deepEqual(split(100, { a: 1, b: 1, c: 1 }), { a: 34, b: 33, c: 33 });

// 300 rolês aleatórios: os saldos somam zero e o acerto zera todo mundo
for (let n = 0; n < 300; n++) {
  const R = m => Math.floor(Math.random() * m), ids = [...'abcdefg'].slice(0, 2 + R(6)), any = () => ids[R(ids.length)];
  const q = { boss: any(), pay: ids.map(i => ({ user_id: i, v: 1 + R(90000), s: R(3) ? 'ok' : 'wait' })),
    exp: Array.from({ length: R(9) }, () => ({ who: any(), v: 1 + R(99999), parts: { [any()]: 1 + R(3), [any()]: 1 } })) };
  const b = balances(q);
  assert.equal(Object.values(b).reduce((a, v) => a + v, 0), 0);
  for (const [de, para, v] of settle(b)) { assert.ok(v > 0); b[de] += v; b[para] -= v; }
  assert.ok(Object.values(b).every(v => v === 0));
}

assert.equal(pixKey('tel', '(62) 99999-1234'), '+5562999991234'); assert.equal(pixKey('tel', '123'), null);
assert.equal(pixKey('cpf', '123.456.789-09'), '12345678909'); assert.equal(pixKey('email', 'A@b.com'), 'a@b.com');
assert.equal(crc16('123456789'), '29B1'); // valor de referência do CRC-16/CCITT-FALSE
// exemplo do manual do BR Code do Banco Central (sem valor), só para conferir o CRC
assert.equal(crc16('00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304'), '1D3D');
const code = pixCode({ key: 'a@b.com', name: 'João da Silva', city: 'Goiânia', v: 20050 });
assert.ok(code.includes('5406200.50') && code.includes('5913JOAO DA SILVA6007GOIANIA')); assert.equal(crc16(code.slice(0, -4)), code.slice(-4));

// localização: 0,001 grau de latitude são 111 m
const a = { lat: -16.7, lng: -49.2 };
assert.equal(Math.round(dist(a, { lat: -16.699, lng: -49.2 })), 111); assert.equal(ponto(rumo(a, { lat: -16.6, lng: -49.2 })), 'ao norte'); assert.equal(ponto(rumo(a, { lat: -16.7, lng: -49.3 })), 'a oeste'); assert.equal(ponto(359), 'ao norte'); assert.equal(metros(1540), '1,5 km');
assert.deepEqual(periodo('fds', '2026-12-30'), ['2027-01-01', '2027-01-03']); assert.deepEqual(periodo('fds', '2027-01-03'), ['2027-01-03', '2027-01-03']); assert.deepEqual(periodo('fds', '2027-01-02'), ['2027-01-02', '2027-01-03']);

// só links de evento dos sites aceitos
assert.equal(link('https://sympla.com.br/evento/x-y/12?utm=1').url, 'https://www.sympla.com.br/evento/x-y/12');
for (const u of ['http://www.sympla.com.br/evento/x/1', 'https://www.sympla.com.br.mal.com/evento/x/1', 'https://127.0.0.1/evento/x/1', 'https://www.sympla.com.br:81/evento/x/1', 'https://www.sympla.com.br/api/x', 'javascript:alert(1)', undefined]) assert.equal(link(u), null, u);
const card = (q, l) => `<article data-id="b-1"><h3><a href="https://bileto.sympla.com.br/event/1">Tributo &amp; Cia</a></h3><p>${q}</p><p>${l}</p><p>A partir de R$ 110,00</p></article>`;
const [b1] = bileto(card('Sáb, 27 fev 2027 · 20h', 'Goiânia · GO')), [b2] = bileto(card('31 dez 2026 a 2 jan 2027', 'Goiânia · GO'));
assert.deepEqual([b1.n, b1.d, b1.t, b1.c], ['Tributo & Cia', '2027-02-27', '20:00', 'Goiânia']); assert.deepEqual([b2.d, b2.e], ['2026-12-31', '2027-01-02']);
const bd = bilheteria('<meta property="og:title" content="Bilheteria Digital | Funk - Casa Goiânia - GO"><span class="data">05</span> <span class="mes">Fev</span><h3 class="textinfo">Goiânia - GO<br/><span>Casa</span><br/><span>Sexta às 22:00</span></h3>', 'u', new Date(2026, 11, 29));
assert.deepEqual([bd.n, bd.d, bd.t, bd.p], ['Funk', '2027-02-05', '22:00', 'Casa, Goiânia - GO']);
const ev = (n, s, u) => ({ n, s, u, d: '2027-01-23', t: '' }); assert.equal(unir([ev('Fiesta Papi', 'Zig', 1), ev('FIESTA PAPI Goiânia', 'Sympla', 2), ev('Rock Beats', 'Sympla', 3)]).length, 2);
console.log('ok');
