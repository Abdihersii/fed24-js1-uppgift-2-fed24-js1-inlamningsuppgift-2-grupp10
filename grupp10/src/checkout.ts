import { placeOrder } from './services/API';
import { validateForm } from './models/validation';
import { calculateCartTotal, CartItem } from './models/cartItem';


// Funktion för att beräkna totalbeloppet för varukorgen
function calculateTotalAmount(cart: CartItem[]): number {
  return cart.reduce((total, item) => total + item.total, 0);
}

// Funktion för att rendera varukorgen på checkout-sidan
function renderCheckoutCart(): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]"); // Hämtar varukorgen från localStorage
  const checkoutCartContainer = document.getElementById("checkout-cart-container");

  if (checkoutCartContainer) {
    checkoutCartContainer.innerHTML = ""; // Rensar tidigare innehåll

    if (cart.length === 0) {
      checkoutCartContainer.innerHTML = "<p>Din varukorg är tom!</p>"; // Om varukorgen är tom
      return;
    }

    cart.forEach((item, index) => {
      checkoutCartContainer.innerHTML += `
        <div class="cart-item mb-3" data-index="${index}">
          <img src="https://www.bortakvall.se${item.thumbnail}" alt="${item.name}" class="cart-item-thumbnail">
          <div>
            <h5>${item.name}</h5>
            <p>Antal: ${item.qty}</p>
            <p>Styckpris: ${item.price} kr</p>
            <p>Pris: ${item.total} kr</p>
          </div>
        </div>`;
    });

    // Visar totalbeloppet
    const totalAmount = calculateTotalAmount(cart);
    checkoutCartContainer.innerHTML += `
      <div class="cart-total mt-3">
        <h5>Total: ${totalAmount} kr</h5>
      </div>`;
  } else {
    console.error("Checkout cart container element not found"); // Om elementet inte hittas
  }
}
document.addEventListener("DOMContentLoaded", () => {
  renderCheckoutCart(); // Rendera varukorgen när sidan laddas
});

async function validateAndSubmitOrder(event: Event): Promise<void> {
  event.preventDefault(); // Förhindrar att formuläret skickas direkt

  // Hämtar data från formuläret
  const firstName = (document.getElementById("firstname") as HTMLInputElement).value.trim();
  const lastName = (document.getElementById("lastname") as HTMLInputElement).value.trim();
  const address = (document.getElementById("address") as HTMLInputElement).value.trim();
  const postalCode = (document.getElementById("postalCode") as HTMLInputElement).value.trim();
  const city = (document.getElementById("city") as HTMLInputElement).value.trim();
  const phone = (document.getElementById("phone") as HTMLInputElement).value.trim();
  const email = (document.getElementById("email") as HTMLInputElement).value.trim();

  // Validerar formulärdata
  const formData = { firstName, lastName, address, postalCode, phone, email };
  const errors = validateForm(formData);

  // Visar eventuella felmeddelanden om fälten är ogiltiga
  const errorElement = document.getElementById("error-message");
  if (errorElement) {
    errorElement.innerHTML = errors.join("<br>");
    errorElement.style.display = errors.length ? "block" : "none";
  }

  if (errors.length) {
    return; // Om det finns fel, avbryt beställningen
  }

  

  // Om valideringen är OK, skapas en beställning
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");

  // Kontrollera om varukorgen är en array och inte tom
  if (!Array.isArray(cart) || cart.length === 0) {
    alert("Din varukorg är tom!"); // Om varukorgen är tom
    return;
  }

  // Skapar en order med nödvändiga fält
  const order = {
    customer_first_name: firstName,
    customer_last_name: lastName,
    customer_address: address,
    customer_postcode: postalCode,
    customer_city: city,
    customer_phone: phone, 
    customer_email: email,
    order_items: cart,
    order_total: calculateCartTotal(cart),
  };

  console.log("Order object being sent:", order); // För debugging: Loggar orderobjektet

  try {
    // Lägg till en laddningsindikator
    const loadingElement = document.getElementById("loading-message");
    if (loadingElement) {
      loadingElement.style.display = "block"; // Visa laddningsindikator
    }

    // Skicka beställningen till API:t

//funktion där API-svaret tas emot
const orderResponse = await placeOrder(order);

if (orderResponse) {
  const orderNumber = orderResponse.id; 
  const orderTotal = orderResponse.order_total;

  console.log("Ordernummer:", orderNumber);
  console.log("Ordertotal:", orderTotal);

  if (orderNumber && orderTotal) {
    alert(`Tack för din beställning! \nOrdernummer: ${orderNumber} \nTotal: ${orderTotal} kr`);
    localStorage.removeItem("cart");
    renderCheckoutCart();
  } else {
    console.error("Ordernummer eller totalbelopp är inte korrekt:", orderResponse);
    alert("Det uppstod ett problem med att hämta din beställning. Försök igen.");
  }
} else {
  console.error("Kunde inte lägga beställningen. Ordern returnerade null.");
  alert("Det uppstod ett problem med att lägga din beställning. Försök igen.");
}
  } catch (error) {
    console.error("Error placing order:", error); // Fel vid beställning
    alert("Ett fel inträffade vid beställningen. Försök igen senare.");
  } finally {
    // Dölj laddningsindikatorn när beställningen är klar
    const loadingElement = document.getElementById("loading-message");
    if (loadingElement) {
      loadingElement.style.display = "none"; // Döljer laddningsindikatorn
    }
  }
}

// Lyssnar på submit-event på checkout-formuläret
document.addEventListener('DOMContentLoaded', () => {
  const checkoutForm = document.getElementById("checkout-form") as HTMLFormElement;

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (event) => {
      await validateAndSubmitOrder(event); // Använder den redan definierade funktionen för validering och beställning
    });
  }
});