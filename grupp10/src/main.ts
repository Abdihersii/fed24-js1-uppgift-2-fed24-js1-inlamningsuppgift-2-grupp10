import { getProducts, placeOrder } from "./services/API";
import { calculateCartTotal, CartItem } from "./models/cartItem";
import "./style/Style.css";

async function renderProducts(): Promise<void> {
  try {
    const response = await getProducts();
    console.log(response); // Logga hela svaret för att kontrollera strukturen
    if (Array.isArray(response.data)) {
      const productList = document.getElementById("product-list");
      if (productList) {
        response.data.forEach(
          (product: {
            images: { large: any; thumbnail: any };
            name: any;
            price: any;
            id: any;
          }) => {
            productList.innerHTML += `<div class="col-lg-4 col-md-6 col-sm-12">
              <div class="card border-0 shadow-sm">
                <img src="https://www.bortakvall.se${product.images.large}" class="card-img-top" alt="${product.name}">
                <div class="card-body">
                  <h5 class="card-title text-center text-dark">${product.name}</h5>
                  <p class="fw-bold text-center text-dark">Pris: ${product.price} kr</p>
                  <button class="btn btn-dark d-block mx-auto mt-3 add-to-cart" 
                    data-id="${product.id}" data-name="${product.name}" 
                    data-price="${product.price}" data-thumbnail="${product.images.thumbnail}">
                    Lägg i varukorg
                  </button>
                </div>
              </div>
            </div>`;
          }
        );
        setupAddToCartButtons();
      } else {
        console.error("Product list element not found");
      }
    } else {
      console.error("Data är inte en array");
    }
  } catch (error) {
    console.error("Fel vid rendering av produkter:", error);
  }
}

function setupAddToCartButtons(): void {
  document.querySelectorAll(".add-to-cart").forEach((button) => {
    button.addEventListener("click", (event) => {
      const target = event.target as HTMLButtonElement;
      const productId = target.dataset.id!;
      const name = target.dataset.name!;
      const price = Number(target.dataset.price!);
      const thumbnail = target.dataset.thumbnail!;

      addToCart({
        productId,
        name,
        price,
        thumbnail,
        quantity: 1,
        total: price,
        stock_status: ""
      });
    });
  });
}

function addToCart(item: CartItem): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  const existingItem = cart.find(
    (cartItem) => cartItem.productId === item.productId
  );

  if (existingItem) {
    existingItem.quantity += 1;
    existingItem.total = calculateCartTotal([existingItem]);
  } else {
    cart.push(item);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

function renderCart(): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  const cartContainer = document.getElementById("cart");
  const cartTotal = document.getElementById("cart-total");

  if (cartContainer && cartTotal) {
    cartContainer.innerHTML = "";
    if (cart.length === 0) {
      cartContainer.innerHTML = `<p>Din varukorg är tom.</p>`;
    } else {
      cart.forEach((item) => {
        cartContainer.innerHTML += `<div class="cart-item">
            <img src="${item.thumbnail}" alt="${item.name}" class="cart-item-thumbnail">
            <div>
              <h5>${item.name}</h5>
              <p>Antal: ${item.quantity}</p>
              <p>Pris: ${item.total} kr</p>
            </div>
          </div>`;
      });
      cartTotal.textContent = `Total: ${calculateCartTotal(cart)} kr`;
    }
  }
}

function renderCheckout(): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  const checkoutContainer = document.getElementById("checkout-container");
  const cartTotal = document.getElementById("checkout-total");

  if (checkoutContainer && cartTotal) {
    checkoutContainer.innerHTML = "";
    if (cart.length === 0) {
      checkoutContainer.innerHTML = `<p>Din varukorg är tom.</p>`;
    } else {
      cart.forEach((item) => {
        checkoutContainer.innerHTML += `<div class="checkout-item">
            <img src="${item.thumbnail}" alt="${item.name}" class="checkout-item-thumbnail">
            <div>
              <h5>${item.name}</h5>
              <p>Antal: ${item.quantity}</p>
              <p>Pris: ${item.total} kr</p>
            </div>
          </div>`;
      });
      cartTotal.textContent = `Totalt: ${calculateCartTotal(cart)} kr`;
    }
  }
}

async function createOrder(): Promise<void> {
  try {
    const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
    if (cart.length === 0) {
      alert("Din varukorg är tom!");
      return;
    }

    const order = {
      name: "Kundens namn", // Hämta från formulär
      address: "Adress", // Hämta från formulär
      postalCode: "Postnummer", // Hämta från formulär
      city: "Stad", // Hämta från formulär
      phone: "Telefonnummer", // Hämta från formulär
      email: "Email", // Hämta från formulär
      orderItems: cart,
      orderTotal: calculateCartTotal(cart),
    };

    await placeOrder(order);
    alert("Beställningen lyckades!");
    localStorage.removeItem("cart");
    renderCart();
  } catch (error) {
    console.error("Fel vid beställning:", error);
  }
}

document.getElementById("place-order")?.addEventListener("click", createOrder);

window.onload = () => {
  console.log("Window loaded");
  renderProducts();
  createGoToCheckoutButton();
};

function createGoToCheckoutButton(): void {
  const goToCheckoutButton = document.createElement("button");
  goToCheckoutButton.id = "go-to-checkout";
  goToCheckoutButton.textContent = "Gå till kassa";
  document.body.appendChild(goToCheckoutButton);

  goToCheckoutButton.addEventListener("click", renderCheckout);
}

// Importera alla valideringsfunktionerna

import {
  validateName,
  validateAddress,
  validatePostcode,
  validatePhone,
  validateEmail,
} from "./models/validation";
import { Order } from "./models/order";

// Funktion för att validera formuläret och skapa order

function validateAndSubmitOrder(event: Event): void {
  event.preventDefault(); // Förhindra att formuläret skickas direkt

  // Hämta formulärdata

  const name = (document.getElementById("name") as HTMLInputElement).value;
  const address = (document.getElementById("address") as HTMLInputElement)
    .value;
  const postalCode = (document.getElementById("postalCode") as HTMLInputElement)
    .value;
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
      renderCart(); // Uppdatera varukorgen (om den har ändrats)
    })
    .catch((error) => {
      console.error("Fel vid beställning:", error);
    });
}

// Lägg till eventlistener för formulär
const checkoutForm = document.getElementById(
  "checkout-form"
) as HTMLFormElement;
if (checkoutForm) {
  checkoutForm.addEventListener("submit", validateAndSubmitOrder);
}
