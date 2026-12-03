$( document ).ready(function() {

  const messageP = $('#message');
  const summaryCount = $('#summaryCount');
  const submitOrder = $('#submitOrder');
  const summaryTotal = $('#summaryTotal');

  // These values keep the menu summary in sync with the saved cart.
  let selectedItems = [];
  let totalCents = 0;
  let ready = false;

  // Each menu card's controls are saved here so they can be updated later.
  const controls = [];

  function formatMoney(cents) {
    const dollars = cents / 100;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(dollars);
  }

  function findSelectedItem(itemId) {
    for (let i = 0; i < selectedItems.length; i++) {
      if (selectedItems[i].id === itemId) {
        return selectedItems[i];
      }
    }
    return null;
  }

  function findControls(itemId) {
    for (let i = 0; i < controls.length; i++) {
      if (controls[i].item.id === itemId) {
        return controls[i];
      }
    }
    return null;
  }

  function showListOnPage(syncQuantities) {
    // Rebuild the summary and, when requested, reset each input to its saved quantity.
    $( "#list" ).empty();

    if (selectedItems.length === 0) {
      $( "#list" ).append( "<li>No items selected yet.</li>" );
    } else {
      for (let i = 0; i < selectedItems.length; i++) {
        const item = selectedItems[i];
        $("#list").append("<li>" + (i + 1) + ". " + item.name +
          " - Price: " + formatMoney(item.priceCents) +
          " - Qty: " + item.quantity +
          " - Subtotal: " + formatMoney(item.subtotalCents) + "</li>");
      }
    }

    for (let i = 0; i < controls.length; i++) {
      const control = controls[i];
      const selectedItem = findSelectedItem(control.item.id);
      console.log("Is selected item found?", selectedItem);

      control.input.prop( "disabled", !ready);
      control.save.prop("disabled", !ready);
      control.remove.prop("disabled", !ready);
      control.save.text((selectedItem ? 'Update ' : 'Add ') + control.item.name);
      control.remove.toggle(!(selectedItem == null));

      if (syncQuantities) {
        control.input.value = selectedItem ? String(selectedItem.quantity) : '1';
      }
    }

    submitOrder.prop("disabled", !ready) || selectedItems.length === 0;
    summaryCount.text(selectedItems.length + ' menu item' +
      (selectedItems.length === 1 ? '' : 's') + ' selected');

    if (ready) {
      summaryTotal.textContent = 'Total: ' + formatMoney(totalCents);
    } else {
      summaryTotal.textContent = 'Total unavailable until your cart loads.';
    }
  }

  function showCartError(message, error) {
    console.error(message, error);
    messageP.textContent = message + ': ' + error.message +
      ' Check that browser storage is enabled.';
  }

  function saveItem(item, quantity) {
    console.log("Saving item:", item, "with quantity:", quantity);
    if (!ready) {
      return;
    }

    try {
      const cart = setCartQuantity(item.id, quantity);
      selectedItems = cart.items;
      totalCents = cart.totalCents;

      const control = findControls(item.id);
      if (control) {
        control.input.value = String(quantity);
      }

      messageP.textContent = item.name + ' quantity saved: ' + quantity + '.';
    } catch (error) {
      showCartError('Could not save selection', error);
    } finally {
      showListOnPage(false);
    }
  }

  function removeItem(item) {
    if (!ready) {
      return;
    }

    try {
      const cart = removeCartItem(item.id);
      selectedItems = cart.items;
      totalCents = cart.totalCents;

      const control = findControls(item.id);
      if (control) {
        control.input.value = '1';
      }

      messageP.textContent = item.name + ' was removed from your cart.';
    } catch (error) {
      showCartError('Could not remove selection', error);
    } finally {
      showListOnPage(false);
    }
  }

  function makeMenuCards(menu) {
    // Build one set of page controls for each product in the menu.
    $( "#menu" ).empty();
    controls.length = 0;

    for (let i = 0; i < menu.length; i++) {
      const item = menu[i];
      $( "#menu" ).append( "<div class='product-card' id='product-" + i + "'></div>");
      $ ("#product-" + i).append( "<img src='https://placehold.co/300x300?text=" + encodeURIComponent(item.name) + "' alt='" + item.name + "' class='product-image' />");
      $("#product-" + i).append( "<h3>" + item.name + "</h3>");
      $("#product-" + i).append( "<p>" + formatMoney(item.priceCents) + " each</p>");
      $("#product-" + i).append( "<form class='product-order-form' id='form-" + i + "'></form>");
      
      $("#form-" + i).append( "<label for='quantity-" + i + "'>Qty for " + item.name + "</label>");
      $("#form-" + i).append( "<input type='number' id='quantity-" + i + "' min='1' max='" + String(Number.MAX_SAFE_INTEGER) + "' step='1' required value='1' disabled />");
      $("#form-" + i).append( "<div class='order-actions' id='actions-" + i + "'></div>");
      
      $("#actions-" + i).append( "<button type='button' id='save-" + i + "' disabled>Add " + item.name + "</button>");
      $("#save-" + i).on('click', function () {
        const quantity = Number($( "#quantity-" + i ).val());
        if (!Number.isSafeInteger(quantity) || quantity < 1) {
          messageP.text('Enter a positive whole-number quantity for ' +
            item.name + '.');
            console.log("Invalid quantity for item:", item, "with quantity:", quantity);
            console.log("Is quantity a number?", typeof quantity);
          return;
        }

        saveItem(item, quantity);
      });
      
      $("#actions-" + i).append( "<button type='button' class='remove-item' id='remove-" + i + "' hidden disabled>Remove " + item.name + "</button>");
      $("#remove-" + i).on('click', function () {
        removeItem(item);
      });

      controls.push({
        item: item,
        input: $( "#quantity-" + i ),
        save: $( "#save-" + i ),
        remove: $( "#remove-" + i )
      });
    }
  }

  function initialize() {
    ready = false;
    showListOnPage(false);
    messageP.textContent = 'Loading menu and saved selections...';

    try {
      makeMenuCards(bakeryMenu);
      const cart = loadCart();
      selectedItems = cart.items;
      totalCents = cart.totalCents;
      ready = true;

      if (selectedItems.length > 0) {
        messageP.textContent = 'Your saved selections are loaded.';
      } else {
        messageP.textContent = 'Choose a menu item.';
      }
    } catch (error) {
      console.error('Could not load bakery:', error);
      messageP.textContent = 'Could not load your saved cart: ' + error.message +
        ' Enable browser storage. If a saved quantity is damaged, remove its ' +
        'bakeryCart: entry in browser developer tools and refresh.';
    } finally {
      showListOnPage(true);
    }
  }

  submitOrder.on('click', function () {
    if (ready && selectedItems.length > 0) {
      window.location.assign('payment.html');
    }
  });

  initialize();

  // Reload saved data when returning to this page or when another tab changes the cart.
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      initialize();
    }
  });

  window.addEventListener('storage', function (event) {
    if (event.key === null || event.key.indexOf(cartPrefix) === 0) {
      initialize();
    }
  });
});
