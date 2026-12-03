const orderItems = document.getElementById('orderItems');
const checkoutMessage = document.getElementById('checkoutMessage');
const totalDisplay = document.getElementById('total');

function formatMoney(cents) {
  const dollars = cents / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(dollars);
}

function showCartError(message, error) {
  console.error(message, error);
  $( "#checkoutMessage" ).text(message + ': ' + error.message +
    ' Check that browser storage is enabled.');
}

function saveCartItem(item, quantity) {
  try {
    const cart = setCartQuantity(item.id, quantity);
    renderCart(cart);
    $( "#checkoutMessage" ).text(item.name + ' quantity saved: ' + quantity + '.');
  } catch (error) {
    showCartError('Could not save cart', error);
  }
}

function removeItemFromCheckout(item) {
  try {
    const cart = removeCartItem(item.id);
    renderCart(cart);
    $( "#checkoutMessage" ).text(item.name + ' was removed from your cart.');
  } catch (error) {
    showCartError('Could not remove cart item', error);
  }
}

document.querySelector('form.needs-validation').addEventListener('submit', function (event) {
  event.preventDefault();
  $( "#checkoutMessage" ).text('Payment and order submission are not enabled for this demo.');
});

function renderCart(cart) {
  // Rebuild the table from the latest cart summary.
  const items = cart.items;
  $( "#total" ).text('Total: ' + formatMoney(cart.totalCents));
  $( "#orderItems" ).empty();

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    var rowId = i + 1;
    $( "#orderItems" ).append("<tr id='" + rowId + "'></tr>");

    $("#itemRow" + rowId).append("<td>" + String(i + 1) + "</td>");
    $("#itemRow" + rowId).append("<td>" + item.name + "</td>");
    $("#itemRow" + rowId).append("<td>" + formatMoney(item.priceCents) + "</td>");
    /*addTextCell(row, String(i + 1));
    addTextCell(row, item.name);
    addTextCell(row, formatMoney(item.priceCents));*/

    $("#itemRow" + rowId).append("<td id='qtyCell" + rowId + "'></td>");
    $("#qtyCell" + rowId).append("<form class='d-flex gap-2' id='rowForm" + rowId + "'></form>");

    $("#rowForm" + rowId).append(
      "<input type='number' " +
      "min='1' max='" + String(Number.MAX_SAFE_INTEGER) + "' " +
      "step='1' required value='" + String(item.quantity) + "' " +
      "class='form-control' " +
      "id='qtyInput" + rowId + "'>" +
      "aria-label='Qty for " + item.name + "'");
    $("#qtyInput" + rowId).val(item.quantity);

    $("#rowForm" + rowId).append(
      "<button type='submit' " +
      "class='btn btn-outline-primary btn-sm' " +
      "id='saveButton" + rowId + "' " +
      "aria-label='Save Qty for " + item.name + "'>Save Qty</button>");

    $("#rowForm" + rowId).on('submit', function (event) {
      event.preventDefault();
      const quantity = quantityInput.valueAsNumber;

      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        checkoutMessage.textContent = 'Enter a positive whole-number quantity for ' +
          item.name + '.';
        quantityInput.reportValidity();
        return;
      }

      saveCartItem(item, quantity);
    });

    $("#itemRow" + rowId).append("<td>" + formatMoney(item.subtotalCents) + "</td>");

    $("#itemRow" + rowId).append("<td id='actionsCell" + rowId + "'></td>");
    $("#actionsCell" + rowId).append(
      "<button type='button' " +
      "class='btn btn-outline-danger btn-sm' " +
      "id='removeButton" + rowId + "'>Remove " + item.name + "</button>");

    $("#removeButton" + rowId).on('click', function () {
      removeItemFromCheckout(item);
    });
  }

  if (items.length === 0) {
    $( "#orderItems" ).append("<tr><td colspan='6'>Your cart is empty.</td></tr>");
  }
}

function loadSavedCart() {
  try {
    const cart = loadCart();
    renderCart(cart);

    if (cart.items.length > 0) {
      $( "#checkoutMessage" ).text('Your saved cart is loaded.');
    } else {
      $( "#checkoutMessage" ).text('Your cart is empty. Return to the menu to select an item.');
    }
  } catch (error) {
    console.error('Could not load checkout cart:', error);
    $( "#total" ).text('Total unavailable: could not load your cart.');
    $( "#orderItems" ).empty();
    $( "#checkoutMessage" ).text('Could not load your cart: ' + error.message +
      ' Enable browser storage. If a saved quantity is damaged, remove its ' +
      'bakeryCart: entry in browser developer tools and refresh.');
  }
}

loadSavedCart();

// Reload the cart when returning from another page or when another tab changes it.
window.addEventListener('pageshow', function (event) {
  if (event.persisted) {
    loadSavedCart();
  }
});

window.addEventListener('storage', function (event) {
  if (event.key === null || event.key.indexOf(cartPrefix) === 0) {
    loadSavedCart();
  }
});
