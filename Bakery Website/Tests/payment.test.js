const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const paymentHtml = fs.readFileSync(
  path.join(__dirname, 'payment.html'),
  'utf8'
);

function getTag(html, tagName, id) {
  const pattern = new RegExp(`<${tagName}\\b[^>]*\\bid="${id}"[^>]*>`, 'i');
  return html.match(pattern)?.[0];
}

test('renders the secure payment form', () => {
  assert.match(paymentHtml, /<h5[^>]*>Secure Payment<\/h5>/);
  assert.match(paymentHtml, /<form\b[^>]*class="[^"]*\bneeds-validation\b[^"]*"[^>]*novalidate>/);
  assert.match(
    paymentHtml,
    /<button\b[^>]*type="submit"[^>]*>Pay Now<\/button>/
  );
});

test('includes a required name field', () => {
  const input = getTag(paymentHtml, 'input', 'cardName');

  assert.ok(input);
  assert.match(input, /\btype="text"/);
  assert.match(input, /\brequired\b/);
});

test('includes a required card number field', () => {
  const input = getTag(paymentHtml, 'input', 'cardNumber');

  assert.ok(input);
  assert.match(input, /\btype="text"/);
  assert.match(input, /\brequired\b/);
});

test('includes required expiration and CVV fields', () => {
  const expiry = getTag(paymentHtml, 'input', 'cardExpiry');
  const cvv = getTag(paymentHtml, 'input', 'cardCVV');

  assert.ok(expiry);
  assert.match(expiry, /\btype="text"/);
  assert.match(expiry, /\brequired\b/);

  assert.ok(cvv);
  assert.match(cvv, /\btype="password"/);
  assert.match(cvv, /\bmaxlength="4"/);
  assert.match(cvv, /\brequired\b/);
});
