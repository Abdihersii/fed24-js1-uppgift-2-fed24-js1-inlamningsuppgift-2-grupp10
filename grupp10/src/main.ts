import { getProducts, placeOrder } from "./services/API";
import { calculateCartTotal, CartItem } from "./models/cartItem";
import { getProductCount, Product, sortProductsByName } from './models/productData';
import "./style/Style.css";
import { validateName, validateAddress, validatePostcode, validatePhone, validateEmail, } from "./models/validation";
 import { Order } from "./models/order";

 
 
 async function renderProducts(): Promise<void> {
  try {
    const response = await getProducts();
    let products = response.data;
    
    if (Array.isArray(products)) {
      products = sortProductsByName(products);

      const productCountMessage = getProductCount(products);
      console.log(productCountMessage);

      const productCountElement = document.getElementById("product-count");
      if (productCountElement) {
        productCountElement.textContent = productCountMessage;
      }

      const productList = document.getElementById("product-list");
      if (productList) {
        productList.innerHTML = "";
        products.forEach((product: Product) => {
          const stockStatus = product.stock_status;
          const stockQuantity = product.stock_quantity;
          const isOutOfStock = stockStatus.toLowerCase() === 'out of stock' || stockQuantity === 0;

          productList.innerHTML += `<div class="col-lg-4 col-md-6 col-sm-12">
            <div class="card border-0 shadow-sm">
              <img src="https://www.bortakvall.se${product.images.thumbnail}" class="card-img-top" alt="${product.name}">
              <div class="card-body">
                <h5 class="card-title text-center text-dark">${product.name}</h5>
                <p class="fw-bold text-center text-dark">Pris: ${product.price} kr</p>
                <p class="text-center text-muted">Lagerstatus: ${stockStatus} (Antal: ${stockQuantity})</p>
                <a href="product.html?id=${product.id}" class="btn btn-secondary d-block mx-auto mt-3">Läs mer</a>
                <button class="btn btn-dark d-block mx-auto mt-3 add-to-cart" 
                  data-id="${product.id}" data-name="${product.name}" 
                  data-price="${product.price}" data-thumbnail="${product.images.thumbnail}"
                  data-stock-quantity="${product.stock_quantity}" data-stock-status="${product.stock_status}"
                  ${isOutOfStock ? 'disabled' : ''}>
                  ${isOutOfStock ? 'Ej i lager' : 'Lägg i varukorg'}
                </button>
              </div>
            </div>
          </div>`;
        });
        setupAddToCartButtons();
      } else {
        console.error("Product list element not found");
      }
    } else {
      console.error("Produkter är inte en array");
    }
  } catch (error) {
    console.error("Fel vid rendering av produkter:", error);
  }
}

function setupAddToCartButtons(): void {
  document.querySelectorAll(".add-to-cart").forEach((button) => {
    const buttonElement = button as HTMLButtonElement; // Omvandla till HTMLButtonElement
    const stockQuantity = Number(buttonElement.dataset.stockQuantity!);
    const stockStatus = buttonElement.dataset.stockStatus!;

    // Inaktivera knappen om produkten inte finns i lager
    if (stockStatus.toLowerCase() === 'out of stock' || stockQuantity === 0) {
      buttonElement.disabled = true;
      buttonElement.textContent = 'Ej i lager';
    }

    buttonElement.addEventListener("click", (event) => {
      const target = event.target as HTMLButtonElement;
      const productId = target.dataset.id!;
      const name = target.dataset.name!;
      const price = Number(target.dataset.price!);
      const thumbnail = target.dataset.thumbnail!;
      const stockQuantity = Number(target.dataset.stockQuantity!);
      const stockStatus = target.dataset.stockStatus!;

      addToCart({
        productId,
        name,
        price,
        thumbnail,
        quantity: 1,
        total: price,
        stock_status: stockStatus,
        stock_quantity: stockQuantity,
        images: {
          thumbnail: "",
          large: ""
        }
      });
    }); 
  }); 
} 



//lägg till i varukorgen
function addToCart(item: CartItem): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  const existingItem = cart.find(
    (cartItem) => cartItem.productId === item.productId
  );

  if (existingItem) {
    // Kontrollera lagersaldot innan du ökar kvantiteten
    if (existingItem.quantity < item.stock_quantity) {
      existingItem.quantity += 1;
      existingItem.total = existingItem.quantity * existingItem.price;
    } else {
      alert("Du kan inte lägga till fler produkter än vad som finns i lager.");
      return; // Avbryt om lagersaldot är överskridet
    }
  } else {
    if (item.quantity <= item.stock_quantity) {
      item.total = item.quantity * item.price;
      cart.push(item);
    } else {
      alert("Du kan inte lägga till fler produkter än vad som finns i lager.");
      return; // Avbryt om lagersaldot är överskridet
    }
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  console.log('Cart after adding item:', cart);

  renderCartInOffcanvas();

  // Visa offcanvas
  const offcanvasCartElement = document.getElementById("offcanvasCart");
  if (offcanvasCartElement) {
    const offcanvasCart = new bootstrap.Offcanvas(offcanvasCartElement);
    offcanvasCart.show();
  } else {
    console.error("Offcanvas element not found");
  }
}

//visar produkter i offcanvas
function renderCartInOffcanvas(): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  const cartContainer = document.getElementById("cart-offcanvas-body");

  if (!cartContainer) {
    console.error("Cart container element not found");
    return;
  }

  cartContainer.innerHTML = ""; // Rensa tidigare innehåll

  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>Din varukorg är tom.</p>";
    return;
  }
  cart.forEach((item, index) => {
    cartContainer.innerHTML += `
      <div class="cart-item" data-index="${index}">
        <img src="https://www.bortakvall.se${item.thumbnail}" alt="${item.name}" class="cart-item-thumbnail">
        <div>
          <h5>${item.name}</h5>
          <p>Antal: ${item.quantity}</p>
          <p>Pris: ${item.total} kr</p>
          <button class="btn btn-danger btn-sm remove-from-cart" data-index="${index}">Ta bort</button>
        </div>
      </div>`;
  });
  // Lägg till totalbeloppet längst ner i offcanvas
  const totalAmount = calculateCartTotal(cart);
  cartContainer.innerHTML += `
    <div class="cart-total mt-3">
      <h5>Total: ${totalAmount} kr</h5>
    </div>`;

  // Lägg till eventlyssnare för ta bort-knappar
  const removeButtons = cartContainer.querySelectorAll<HTMLButtonElement>(".remove-from-cart");
  removeButtons.forEach((button) => {
    button.addEventListener("click", (event: Event) => {
      const target = event.currentTarget as HTMLButtonElement;
      const index = target.dataset.index!;
      removeFromCart(Number(index));
      renderCartInOffcanvas(); // Uppdatera vyn efter borttagning
    });
  });

  console.log("Cart container HTML:", cartContainer.innerHTML);
}
function removeFromCart(index: number): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  if (cart.length > index) {
    cart.splice(index, 1); // Ta bort produkten från varukorgen
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCartInOffcanvas(); // Uppdatera varukorgen
  } else {
    console.error("Invalid index for cart item removal");
  }
}


// Anropa funktionen när offcanvas öppnas
document.querySelector("[data-bs-target='#offcanvasCart']")?.addEventListener("click", renderCartInOffcanvas);

function renderCartInCheckout(): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  const checkoutContainer = document.getElementById("checkout-cart-body");
  const checkoutTotal = document.getElementById("checkout-total");

  if (checkoutContainer && checkoutTotal) {
    checkoutContainer.innerHTML = ""; // Rensa tidigare innehåll
    if (cart.length === 0) {
      checkoutContainer.innerHTML = "<p>Din varukorg är tom.</p>";
    } else {
      cart.forEach((item) => {
        checkoutContainer.innerHTML += `
          <div class="checkout-item">
            <img src="https://www.bortakvall.se${item.thumbnail}" alt="${item.name}" class="checkout-item-thumbnail">
            <div>
              <h5>${item.name}</h5>
              <p>Antal: ${item.quantity}</p>
              <p>Pris: ${item.total} kr</p>
            </div>
          </div>`;
      });

      checkoutTotal.textContent = `Totalt: ${calculateCartTotal(cart)} kr`;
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
    renderCartInOffcanvas();
  } catch (error) {
    console.error("Fel vid beställning:", error);
  }
}

document.getElementById("place-order")?.addEventListener("click", createOrder);

window.onload = () => {
  console.log("Window loaded");
  renderProducts();
  
};
document.addEventListener('DOMContentLoaded', () => {
  renderCartInCheckout(); // Rendera varukorgen när kassasidan laddas
}); 

document.addEventListener("DOMContentLoaded", () => {
  const goToCheckoutButton = document.getElementById("go-to-checkout") as HTMLButtonElement;

  if (goToCheckoutButton) {
    goToCheckoutButton.addEventListener("click", () => {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");

      // Kontrollera om varukorgen har produkter
      if (cart.length > 0) {
        // Omdirigera till kassasidan
        window.location.href = "kassavy.html"; // Byt ut detta med rätt kassasida
      } else {
        // Om varukorgen är tom, visa ett meddelande
        alert("Din varukorg är tom. Lägg till produkter först.");
      }
    });
  } else {
    console.error("Knappen för att gå vidare till kassan hittades inte.");
  }
});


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
      renderCartInOffcanvas(); // Uppdatera varukorgen (om den har ändrats)
    })
    .catch((error) => {
      console.error("Fel vid beställning:", error);
    });
}

// Lägg till eventlistener för formulär
document.addEventListener('DOMContentLoaded', () => {
  const checkoutForm = document.getElementById("checkout-form") as HTMLFormElement;
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", validateAndSubmitOrder);
  }
});
