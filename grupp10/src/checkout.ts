import { Order } from './models/order';
import { placeOrder } from './services/API';
import { validateForm } from './models/validation';
import { calculateCartTotal, CartItem } from './models/cartItem';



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
            <p>Pris: ${item.qty * item.price} kr</p>
          </div>
        </div>`;
    });

    // Visar totalbeloppet
    const totalAmount = calculateCartTotal(cart);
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

// Lyssna på "popstate"-event för att hantera navigering bakåt/framåt
window.addEventListener("popstate", () => {
  renderCheckoutCart(); // Rendera om varukorgen
});


// Hämtar och returnerar varukorgen från localStorage
const getCart = (): CartItem[] => {
  try {
    const storedCart = localStorage.getItem("cart");
    if (!storedCart) return [];
    return JSON.parse(storedCart) as CartItem[];
  } catch (error) {
    console.error("Fel vid parsing av varukorgen:", error);
    return [];
  }
};

// Hanterar validering och beställning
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

  // Visar eventuella felmeddelanden
  const errorElement = document.getElementById("error-message");
  if (errorElement) {
    errorElement.innerHTML = errors.join("<br>");
    errorElement.style.display = errors.length ? "block" : "none";
  }

  if (errors.length) {
    return; // Avbryt om det finns valideringsfel
  }

  // Hämtar varukorgen
  const cart: CartItem[] = getCart();

  if (cart.length === 0) {
    alert("Din varukorg är tom!");
    return;
  }

  // Skapar orderobjekt
  const order: Order = {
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

  console.log("Order skickas:", order);

  try {
    // Visa laddningsindikator
    const loadingElement = document.getElementById("loading-message");
    if (loadingElement) loadingElement.style.display = "block";

    // Skicka beställningen
    const orderResponse = await placeOrder(order);

    if (!orderResponse || !orderResponse.id || !orderResponse.order_total) {
      throw new Error("Ordernummer eller totalbelopp saknas i svaret.");
    }

    console.log("Beställning mottagen:", orderResponse);

    alert(`Tack för din beställning! \nOrdernummer: ${orderResponse.id} \nTotal: ${orderResponse.order_total} kr`);

    localStorage.removeItem("cart");
    renderCheckoutCart();
  } catch (error) {
    console.error("Fel vid beställning:", error);
    alert("Det gick inte att lägga din beställning. Försök igen.");
  } finally {
    // Dölj laddningsindikatorn
    const loadingElement = document.getElementById("loading-message");
    if (loadingElement) loadingElement.style.display = "none";
  }
}

// Lyssnar på submit-event
document.addEventListener("DOMContentLoaded", () => {
  const checkoutForm = document.getElementById("checkout-form") as HTMLFormElement;
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", validateAndSubmitOrder);
  }
});