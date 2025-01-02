import { placeOrder } from './services/API';
import { validateName, validateAddress, validatePostcode, validatePhone, validateEmail } from "./models/validation";
import { Order } from "./models/order";
import { calculateCartTotal, CartItem } from './models/cartItem';

document.addEventListener('DOMContentLoaded', () => {
  renderCheckoutCart(); // Rendera varukorgen på kassasidan
  const checkoutForm = document.getElementById("checkout-form") as HTMLFormElement;
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", validateAndSubmitOrder); // Lyssna på formulärskick
  }
});

// Funktion för att rendera varukorgen på kassasidan
function renderCheckoutCart(): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  const checkoutCartContainer = document.getElementById("checkout-cart-container");

  if (checkoutCartContainer) {
    checkoutCartContainer.innerHTML = ""; // Rensa tidigare innehåll

    if (cart.length === 0) {
      checkoutCartContainer.innerHTML = "<p>Din varukorg är tom!</p>";
      return;
    }

    let totalAmount = 0;

    cart.forEach((item, index) => {
      const thumbnail = item.thumbnail ? `https://www.bortakvall.se${item.thumbnail}` : '/path/to/default-image.jpg';
      totalAmount += item.total;

      checkoutCartContainer.innerHTML += `
        <div class="cart-item mb-3" data-index="${index}">
          <img src="${thumbnail}" alt="${item.name}" class="cart-item-thumbnail">
          <div>
            <h5>${item.name}</h5>
            <p>Antal: ${item.quantity}</p>
            <p>Pris: ${item.total} kr</p>
          </div>
        </div>`;
    });

    checkoutCartContainer.innerHTML += `
      <div class="cart-total mt-3">
        <h5>Total: ${totalAmount} kr</h5>
      </div>`;
  } else {
    console.error("Checkout cart container element not found");
  }
}

// Funktion för att validera formuläret och skapa order
function validateAndSubmitOrder(event: Event): void {
  event.preventDefault(); // Förhindra att formuläret skickas direkt

  // Hämta formulärdata
  const name = (document.getElementById("name") as HTMLInputElement).value;
  const address = (document.getElementById("address") as HTMLInputElement).value;
  const postalCode = (document.getElementById("postalCode") as HTMLInputElement).value;
  const city = (document.getElementById("city") as HTMLInputElement).value;
  const phone = (document.getElementById("phone") as HTMLInputElement).value;
  const email = (document.getElementById("email") as HTMLInputElement).value;

  // Enkla valideringar
  let errorMessage = "";
  if (!validateName(name)) {
    errorMessage = "Namn får inte vara tomt!";
  } else if (!validateAddress(address)) {
    errorMessage = "Adress får inte vara tom!";
  } else if (!validatePostcode(postalCode)) {
    errorMessage = "Postnummer måste vara 5 siffror!";
  } else if (!validatePhone(phone)) {
    errorMessage = "Telefonnummer måste bestå av 10 siffror!";
  } else if (!validateEmail(email)) {
    errorMessage = "E-postadressen är inte korrekt!";
  }

  // Visa felmeddelande om någon fält är felaktiga
  const errorElement = document.getElementById("error-message");
  if (errorMessage) {
    if (errorElement) {
      errorElement.textContent = errorMessage;
      errorElement.style.display = "block";
    }
    return;
  }

  

  // Om valideringen är ok, skapa en order
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  if (cart.length === 0) {
    alert("Din varukorg är tom!");
    return;
  }

  const order: Order = {
    name,
    address,
    postalCode,
    city,
    phone,
    email,
    orderItems: cart,
    orderTotal: calculateCartTotal(cart),
  };

  placeOrder(order)
    .then(() => {
      alert("Beställningen lyckades!");
      localStorage.removeItem("cart");
      renderCheckoutCart(); // Uppdatera varukorgen efter beställning
    })
    .catch((error) => {
      console.error("Fel vid beställning:", error);
    });
}
