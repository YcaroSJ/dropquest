import assert from 'node:assert/strict';
import { cents, split, balances, settle, pixKey, pixCode, crc16 } from './www/logica.js';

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
console.log('ok');
