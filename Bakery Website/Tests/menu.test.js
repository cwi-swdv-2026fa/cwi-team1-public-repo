const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Give each test its own pretend browser storage.
function makeTestCart() {
  const saved = new Map();
  const localStorage = {
    getItem: key => saved.has(key) ? saved.get(key) : null,
    setItem: (key, value) => saved.set(key, String(value)),
    removeItem: key => saved.delete(key)
  };

// Run the browser script with pretend storage.
  const menu = vm.createContext({ localStorage });
  const file = path.join(__dirname, '..', 'js', 'storage.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), menu);
  return { menu, saved, localStorage };
}

// Check menu item lookup and cart totals.
test('finds a menu item and calculates the cart total', () => {
  const { menu } = makeTestCart();
  assert.equal(menu.getProductById('Croissant').priceCents, 350);
  assert.equal(menu.getProductById('Unknown item'), null);
  const cart = menu.getCartSummary([{ id: 'Croissant', quantity: 2 }]);
  assert.equal(cart.items[0].subtotalCents, 700);
  assert.equal(cart.totalCents, 700);
  assert.equal(menu.getCartSummary([]).totalCents, 0);
});


//Cart CRUD
test('saves, updates, and removes an item', () => {
  const { menu, saved } = makeTestCart();
  menu.setCartQuantity('Croissant', 2);
  // Updating replaces the saved quantity instead of adding another item.
  const cart = menu.setCartQuantity('Croissant', 3);
  assert.equal(saved.get('bakeryCart:Croissant'), '3');
  assert.equal(cart.items.length, 1);
  assert.equal(menu.loadCart().totalCents, 1050);
  assert.equal(menu.removeCartItem('Croissant').totalCents, 0);
  assert.equal(saved.has('bakeryCart:Croissant'), false);
});


// Check each item's subtotal and the combined total for multiple menu items.
test('calculates the total for multiple menu items', () => {
  const { menu } = makeTestCart();
  const cart = menu.getCartSummary([
    { id: 'Croissant', quantity: 2 },
    { id: 'Blueberry Scone', quantity: 1 }
  ]);
  // Two croissants cost 700 cents; one scone costs 325 cents.
  assert.equal(cart.items.length, 2);
  assert.equal(cart.items[0].subtotalCents, 700);
  assert.equal(cart.items[1].subtotalCents, 325);
  assert.equal(cart.totalCents, 1025);
});


//Removing menu item
test('removing one item keeps the other item in the cart', () => {
  const { menu, saved } = makeTestCart();
  menu.setCartQuantity('Croissant', 2);
  menu.setCartQuantity('Blueberry Scone', 1);
  const cart = menu.removeCartItem('Croissant');

  assert.equal(saved.has('bakeryCart:Croissant'), false);
  assert.equal(saved.get('bakeryCart:Blueberry Scone'), '1');
  assert.equal(cart.items.length, 1);
  assert.equal(cart.items[0].name, 'Blueberry Scone');
  assert.equal(menu.loadCart().totalCents, 325);
});

// Chaos tests check how the cart handles bad data and storage failures.
test('chaos: rejects invalid and damaged data', () => {
  const { menu, saved } = makeTestCart();
  // assert.throws passes when the function reports an error.
  for (const quantity of [0, -1, 1.5, '2']) {
    assert.throws(() => menu.getCartSummary([{ id: 'Croissant', quantity }]));
  }
  assert.throws(() => menu.getCartSummary([{ id: 'Unknown item', quantity: 1 }]));
  saved.set('bakeryCart:Croissant', 'broken');
  assert.throws(() => menu.loadCart(), /Invalid saved quantity/);
});

test('chaos: reports a storage failure', () => {
  const { menu, localStorage } = makeTestCart();
  // Pretend the browser cannot save data.
  localStorage.setItem = () => { throw new Error('Storage unavailable'); };
  assert.throws(() => menu.setCartQuantity('Croissant', 1), /Storage unavailable/);
});