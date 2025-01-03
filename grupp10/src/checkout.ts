import { placeOrder } from './services/API';
import { validateName, validateAddress, validatePostcode, validatePhone, validateEmail } from "./models/validation";
import { Order, createOrder } from "./models/order";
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
async function validateAndSubmitOrder(event: Event): Promise<void> {
  event.preventDefault(); // Förhindra att formuläret skickas direkt

  // Hämta formulärdata
  const name = (document.getElementById("name") as HTMLInputElement).value.trim();
  const address = (document.getElementById("address") as HTMLInputElement).value.trim();
  const postalCode = (document.getElementById("postalCode") as HTMLInputElement).value.trim();
  const city = (document.getElementById("city") as HTMLInputElement).value.trim();
  const phone = (document.getElementById("phone") as HTMLInputElement).value.trim();
  const email = (document.getElementById("email") as HTMLInputElement).value.trim();

  // Enkla valideringar
  let errorMessage = "";
  const nameError = validateName(name);
  const addressError = validateAddress(address);
  const postcodeError = validatePostcode(postalCode);
  const phoneError = validatePhone(phone);
  const emailError = validateEmail(email);

  if (nameError) {
    errorMessage = nameError;
  } else if (addressError) {
    errorMessage = addressError;
  } else if (postcodeError) {
    errorMessage = "Postnummer måste vara 3 siffror följt av ett mellanslag och 2 siffror!";
  } else if (phoneError) {
    errorMessage = "Telefonnummer måste bestå av 10 siffror och kan bara innehålla siffror!";
  } else if (emailError) {
    errorMessage = emailError;
  }

  // Visa felmeddelande om någon fält är felaktiga
  const errorElement = document.getElementById("error-message");
  if (errorElement) {
    errorElement.textContent = errorMessage;
    errorElement.style.display = errorMessage ? "block" : "none";
  }

  if (errorMessage) {
    return;
  }

  // Om valideringen är ok, skapa en order
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  if (cart.length === 0) {
    alert("Din varukorg är tom!");
    return;
  }

  const order: Order | null = createOrder(name, address, postalCode, city, phone, email, cart);
  if (!order) {
    alert("En eller flera produkter är slut i lager!");
    return;
  }

  try {
    const orderResponse = await placeOrder(order);
    if (orderResponse) {
      alert("Beställningen lyckades!");
      localStorage.removeItem("cart");
      renderCheckoutCart(); // Uppdatera varukorgen efter beställning

      // Visa beställningsinformation
      const orderSuccessElement = document.getElementById("order-success");
      const orderIdElement = document.getElementById("order-id");
      const orderTotalElement = document.getElementById("order-total");
      if (orderSuccessElement && orderIdElement && orderTotalElement) {
        orderIdElement.textContent = `Beställnings-ID: ${orderResponse.id}`;
        orderTotalElement.textContent = `Totalbelopp: ${orderResponse.orderTotal} kr`;
        orderSuccessElement.style.display = "block";
      }
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes("Validation errors")) {
      const errorData = JSON.parse(error.message); // Antar att felmeddelandet innehåller JSON-sträng med fel
      let validationErrors = "Valideringsfel:\n";
      Object.entries(errorData).forEach(([field, messages]) => {
        if (Array.isArray(messages)) {
          validationErrors += `${field}: ${messages.join(', ')}\n`;
        } else {
          validationErrors += `${field}: ${messages}\n`;
        }
      });

      const errorElement = document.getElementById("error-message");
      if (errorElement) {
        errorElement.textContent = validationErrors;
        errorElement.style.display = "block";
      }
    } else {
      console.error("Fel vid beställning:", error);
      alert("Ett fel inträffade vid beställningen. Försök igen senare.");
    }
  }
}
