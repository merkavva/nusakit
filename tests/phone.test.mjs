import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidPhone,
  normalizePhone,
  formatPhone,
  detectCarrier,
  toWhatsAppUrl,
} from '../dist/esm/phone.js';

test('validates and normalizes messy Indonesian mobile inputs', () => {
  const inputs = [
    '0812-3456-7890',
    '+62 812 3456 7890',
    '6281234567890',
    '(+62) 0812-3456-7890',
    '812.3456.7890',
    '  +6281234567890  ',
  ];

  for (const raw of inputs) {
    assert.equal(isValidPhone(raw), true, `Expected valid: ${raw}`);
    assert.equal(normalizePhone(raw), '+6281234567890');
    assert.equal(normalizePhone(raw, 'e164'), '+6281234567890');
    assert.equal(normalizePhone(raw, 'local'), '081234567890');
    assert.equal(normalizePhone(raw, 'whatsapp'), '6281234567890');
    assert.equal(normalizePhone(raw, 'international'), '+62 812-3456-7890');
  }
});

test('enforces Indonesian mobile length bounds (10-13 local digits) and rejects invalid numbers', () => {
  assert.equal(isValidPhone('0812345678'), true); // 10 digits
  assert.equal(isValidPhone('0812345678901'), true); // 13 digits

  assert.equal(isValidPhone('081234567'), false); // 9 digits
  assert.equal(isValidPhone('08123456789012'), false); // 14 digits
  assert.equal(isValidPhone('08001234567'), false); // 080x toll-free/service
  assert.equal(isValidPhone('+1 812 345 6789'), false); // non-ID country code
  assert.equal(isValidPhone('0812abc4567'), false);
  assert.equal(isValidPhone('0812+3456789'), false);
  assert.equal(isValidPhone(''), false);

  assert.equal(normalizePhone('invalid'), null);
});

test('detects all major Indonesian carriers', () => {
  assert.equal(detectCarrier('08111234567'), 'Telkomsel');
  assert.equal(detectCarrier('+6285212345678'), 'Telkomsel');
  assert.equal(detectCarrier('085612345678'), 'Indosat');
  assert.equal(detectCarrier('089612345678'), 'Tri');
  assert.equal(detectCarrier('087812345678'), 'XL');
  assert.equal(detectCarrier('083812345678'), 'AXIS');
  assert.equal(detectCarrier('088112345678'), 'Smartfren');
  assert.equal(detectCarrier('08001234567'), null);
});

test('formats phone numbers and generates WhatsApp URLs', () => {
  assert.equal(formatPhone('081234567890'), '+62 812-3456-7890');
  assert.equal(formatPhone('0812345678', { format: 'international' }), '+62 812-345-678');
  assert.equal(
    formatPhone('081234567890', { format: 'local', separator: ' ' }),
    '0812 3456 7890',
  );
  assert.equal(formatPhone('081234567890', { format: 'e164' }), '+6281234567890');
  assert.equal(formatPhone('081234567890', { format: 'whatsapp' }), '6281234567890');
  assert.equal(formatPhone('not-a-phone'), null);

  assert.equal(toWhatsAppUrl('0812-3456-7890'), 'https://wa.me/6281234567890');
  assert.equal(
    toWhatsAppUrl('0812-3456-7890', 'Halo, mau tanya!'),
    'https://wa.me/6281234567890?text=Halo%2C%20mau%20tanya!',
  );
  assert.equal(toWhatsAppUrl('12345'), null);
});
