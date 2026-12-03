// Prices are stored as whole cents so calculations do not use fractions.
  const bakeryMenu = [
    { id: 'Croissant', name: 'Croissant', priceCents: 350 },
    { id: 'Blueberry Scone', name: 'Blueberry Scone', priceCents: 325 },
    { id: 'Cinnamon Roll', name: 'Cinnamon Roll', priceCents: 400 },
    { id: 'Chocolate Muffin', name: 'Chocolate Muffin', priceCents: 300 }
  ];

  // Each product's saved quantity uses a key such as "bakeryCart:Croissant".
  const cartPrefix = 'bakeryCart:';

  function getProductById(itemId) {
    for (let i = 0; i < bakeryMenu.length; i++) {
      if (bakeryMenu[i].id === itemId) {
        return bakeryMenu[i];
      }
    }
    return null;
  }

  function getCartSummary(selections) {
    if (!Array.isArray(selections)) {
      throw new Error('Saved cart must be a list.');
    }

    // Validate each selection and add its price and subtotal from the menu.
    const items = [];
    let totalCents = 0;

    for (let i = 0; i < selections.length; i++) {
      const selection = selections[i];

      if (selection === null || typeof selection !== 'object') {
        throw new Error('Cart items need a menu item and a positive whole-number quantity.');
      }

      const product = getProductById(selection.id);
      const quantity = selection.quantity;

      if (product === null || !Number.isSafeInteger(quantity) || quantity < 1) {
        throw new Error('Cart items need a menu item and a positive whole-number quantity.');
      }

      // A product should only appear once in the cart.
      let itemAlreadyAdded = false;
      for (let j = 0; j < items.length; j++) {
        if (items[j].id === selection.id) {
          itemAlreadyAdded = true;
          break;
        }
      }

      if (itemAlreadyAdded) {
        throw new Error('Saved cart contains duplicate items.');
      }

      const subtotalCents = product.priceCents * quantity;
      totalCents = totalCents + subtotalCents;

      // JavaScript can lose precision for very large numbers.
      if (!Number.isSafeInteger(subtotalCents) || !Number.isSafeInteger(totalCents)) {
        throw new Error('Cart amount is too large. Reduce the quantity.');
      }

      items.push({
        id: product.id,
        name: product.name,
        priceCents: product.priceCents,
        quantity: quantity,
        subtotalCents: subtotalCents
      });
    }

    return {
      items: items,
      totalCents: totalCents
    };
  }

  function loadCart() {
    // Browser storage returns text, so check each quantity before using it.
    const selections = [];

    for (let i = 0; i < bakeryMenu.length; i++) {
      const product = bakeryMenu[i];
      const savedQuantity = localStorage.getItem(cartPrefix + product.id);

      if (savedQuantity !== null) {
        // Only accept a positive whole-number string, such as "2".
        if (!/^[1-9]\d*$/.test(savedQuantity)) {
          throw new Error('Invalid saved quantity for ' + product.name + '.');
        }

        const quantity = Number(savedQuantity);
        selections.push({
          id: product.id,
          quantity: quantity
        });
      }
    }

    return getCartSummary(selections);
  }

  function setCartQuantity(itemId, quantity) {
    const cart = loadCart();
    let itemFound = false;

    for (let i = 0; i < cart.items.length; i++) {
      if (cart.items[i].id === itemId) {
        cart.items[i].quantity = quantity;
        itemFound = true;
        break;
      }
    }

    if (!itemFound) {
      cart.items.push({
        id: itemId,
        quantity: quantity
      });
    }

    const summary = getCartSummary(cart.items);
    localStorage.setItem(cartPrefix + itemId, String(quantity));
    return summary;
  }

  function removeCartItem(itemId) {
    const cart = loadCart();
    const remainingItems = [];

    for (let i = 0; i < cart.items.length; i++) {
      const item = cart.items[i];
      if (item.id !== itemId) {
        remainingItems.push({
          id: item.id,
          quantity: item.quantity
        });
      }
    }

    const summary = getCartSummary(remainingItems);
    localStorage.removeItem(cartPrefix + itemId);
    return summary;
  }
