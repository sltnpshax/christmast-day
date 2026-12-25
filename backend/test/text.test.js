const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanText, sanitizeHex } = require('../lib/text');

test('cleanText menghapus null byte, spasi tepi, dan memotong panjang', () => {
  assert.equal(cleanText('  halo\u0000 dunia  ', 20), 'halo dunia');
  assert.equal(cleanText('abcdefghij', 4), 'abcd');
  assert.equal(cleanText(null, 10), '');
});

test('sanitizeHex memvalidasi warna dan fallback ke emas', () => {
  assert.equal(sanitizeHex('#ABCDEF'), '#abcdef');
  assert.equal(sanitizeHex('merah'), '#d4a34b');
  assert.equal(sanitizeHex(''), '#d4a34b');
});
