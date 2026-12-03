const customerName = document.getElementById('customerName');
const orderDate = document.getElementById('orderDate');
const confirmedItems = document.getElementById('confirmedItems');
const orderTotal = document.getElementById('orderTotal');
const confirmationNumber = document.getElementById('confirmationNumber');

// Format the order total using the existing cents-based cart system.
function formatMoney(cents) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(cents / 100);
}

// Generate a random demo confirmation number.
function generateConfirmationNumber() {
    return 'BAKERY-' +
        Math.random().toString(36).substring(2, 8).toUpperCase();
}

function showConfirmation() {

    try {

        const cart = loadCart();

        // Display current date.
        orderDate.textContent =
            new Date().toLocaleDateString();

        // Generate confirmation number.
        confirmationNumber.textContent =
            generateConfirmationNumber();

        // Clear existing order list.
        confirmedItems.textContent = '';

        // Display each purchased item.
        if (cart.items.length > 0) {
            for (let i = 0; i < cart.items.length; i++) {
                const item = cart.items[i];
                const listItem = document.createElement('li');
                listItem.textContent =
                    item.name +
                    ' - Quantity: ' + item.quantity +
                    ' - Subtotal: ' + formatMoney(item.subtotalCents);
                confirmedItems.appendChild(listItem);
            }
        } else {
            const emptyItem = document.createElement('li');
            emptyItem.textContent = 'No saved order items found.';
            confirmedItems.appendChild(emptyItem);
        }

        // Display final order total.
        orderTotal.textContent = formatMoney(cart.totalCents);

    } catch (error) {

        console.error('Could not load confirmation:', error);
        confirmedItems.textContent = '';
        const errorItem = document.createElement('li');
        errorItem.textContent =
            'Unable to retrieve your saved order.';
        confirmedItems.appendChild(errorItem);
        orderTotal.textContent = 'Unavailable';
        confirmationNumber.textContent = 'Unavailable';
    }
}

showConfirmation();
