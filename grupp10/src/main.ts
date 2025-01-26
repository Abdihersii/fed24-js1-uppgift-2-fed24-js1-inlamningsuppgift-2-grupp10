import { getProducts, getProductById } from "./services/API";
import { calculateCartTotal, CartItem } from "./models/cartItem";
import { getProductCount, Product, sortProductsByName,} from "./models/productData";
import "./style/Style.css";


console.log("Script is loaded"); // Check if the script is loaded

window.onload = () => {
  console.log("Window loaded"); // Check if the window load event is triggered
  renderProducts();
};

async function renderProducts(): Promise<void> {
  console.log("renderProducts function called");

  try {
    const products = await getProducts();
    console.log("Fetched products:", products);

    if (Array.isArray(products) && products.length > 0) {
      const sortedProducts = sortProductsByName(products);
      console.log("Sorted products:", sortedProducts);

      const productCountMessage = getProductCount(sortedProducts);
      console.log("Product count message:", productCountMessage);

      const productCountElement = document.getElementById("product-count");
      if (productCountElement) {
        productCountElement.textContent = productCountMessage;
      }

      const productList = document.getElementById("product-list");
      if (productList) {
        console.log("Rendering products to product list element");
        productList.innerHTML = ""; // Tömmer befintliga produkter först
        sortedProducts.forEach((product: Product) => {
          const stockStatus = product.stock_status;
          const stockQuantity = product.stock_quantity;
          const isOutOfStock =
            stockStatus.toLowerCase() === "out of stock" || stockQuantity === 0;

          productList.innerHTML += `
            <div class="col-lg-4 col-md-6 col-sm-12">
              <div class="card border-0 shadow-sm">
                <img src="https://www.bortakvall.se${
                  product.images.thumbnail
                }" class="card-img-top" alt="${product.name}">
                <div class="card-body">
                  <h5 class="card-title text-center text-dark">${
                    product.name
                  }</h5>
                  <p class="fw-bold text-center text-dark">Pris: ${
                    product.price
                  } kr</p>
                  <p class="text-center text-muted">Lagerstatus: ${stockStatus} (Antal: ${stockQuantity})</p>
                  <button class="btn btn-secondary d-block mx-auto mt-3 read-more" 
                    data-bs-toggle="modal" data-bs-target="#productModal"
                    data-id="${product.id}" data-name="${product.name}" 
                    data-price="${product.price}" data-description="${
            product.description
          }"
                    data-image="https://www.bortakvall.se${
                      product.images.thumbnail
                    }"
                    data-stock="${stockStatus} (Antal: ${stockQuantity})">
                    Läs mer
                  </button>
                  <button class="btn btn-dark d-block mx-auto mt-3 add-to-cart" 
                    data-id="${product.id}" data-name="${product.name}" 
                    data-price="${product.price}" data-thumbnail="${
            product.images.thumbnail
          }"
                    data-stock-quantity="${
                      product.stock_quantity
                    }" data-stock-status="${product.stock_status}"
                    ${isOutOfStock ? "disabled" : ""}>
                    ${isOutOfStock ? "Ej i lager" : "Lägg i varukorg"}
                  </button>
                </div>
              </div>
            </div>`;
        });
        setupAddToCartButtons();
        setupReadMoreButtons();
      } else {
        console.error("Product list element not found");
      }
    } else {
      console.error("Produkter är inte en array eller är tomt");
    }
  } catch (error) {
    console.error("Fel vid rendering av produkter:", error);
  }
}

function setupReadMoreButtons(): void {
  document.querySelectorAll(".read-more").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const target = event.currentTarget as HTMLButtonElement;
      const productId = target.dataset.id!;

      try {
        // Hämta produktdata från API:t
        const product = await getProductById(productId);

        // Uppdatera modalens innehåll
        const modalTitle = document.getElementById("productModalLabel");
        const modalImage = document.getElementById("modalProductImage") as HTMLImageElement;
        const modalDescription = document.getElementById("modalProductDescription");
        const modalPrice = document.getElementById("modalProductPrice");
        const modalStock = document.getElementById("modalProductStock");

        // Uppdatera titel och bild
        if (modalTitle) modalTitle.textContent = product.name;
        if (modalImage) modalImage.src = `https://www.bortakvall.se${product.images.large}`;
        if (modalDescription) modalDescription.innerHTML = product.description;
        if (modalPrice) modalPrice.textContent = `Pris: ${product.price} kr`;

        // Hantera lagerstatus med färg
        if (modalStock) {
          const stockStatusElement = modalStock as HTMLElement;
          stockStatusElement.textContent = `Lagerstatus: ${product.stock_status} (${product.stock_quantity} i lager)`;

          // Lägg till färg beroende på lagerstatus
          stockStatusElement.classList.remove("in-stock", "out-of-stock");
          if (product.stock_status.toLowerCase() === "in stock") {
            stockStatusElement.classList.add("in-stock");
          } else if (product.stock_status.toLowerCase() === "out of stock") {
            stockStatusElement.classList.add("out-of-stock");
          }
        }
      } catch (error) {
        console.error("Fel vid hämtning av produkt:", error);
        alert("Kunde inte hämta produktens detaljer. Försök igen senare.");
      }
    });
  });
}

function setupAddToCartButtons(): void {
  document.querySelectorAll(".add-to-cart").forEach((button) => {
    const buttonElement = button as HTMLButtonElement;
    const stockQuantity = Number(buttonElement.dataset.stockQuantity!);
    const stockStatus = buttonElement.dataset.stockStatus!;

    // Inaktivera knappen om produkten inte finns i lager
    if (stockStatus.toLowerCase() === "out of stock" || stockQuantity === 0) {
      buttonElement.disabled = true;
      buttonElement.textContent = "Ej i lager";
    }

    buttonElement.addEventListener("click", (event) => {
      const target = event.target as HTMLButtonElement;
      const product_id = target.dataset.id!;
      const name = target.dataset.name!;
      const price = Number(target.dataset.price!);
      const thumbnail = target.dataset.thumbnail!;
      const stockQuantity = Number(target.dataset.stockQuantity!);
      const stockStatus = target.dataset.stockStatus!;

      // Lägg till produkten i varukorgen
      addToCart({
        product_id,
        name,
        price,
        qty: 1,
        total: price,
        stock_status: stockStatus,
        stock_quantity: stockQuantity,
        thumbnail,
        images: { 
          thumbnail: "",
          large: "",
        },
        item_price: price,
        item_total: price,
      });
    });
  });
}

//lägg till i varukorgen
function addToCart(item: CartItem): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  const existingItem = cart.find(
    (cartItem) => cartItem.product_id === item.product_id
  );

  if (existingItem) {
    // Kontrollera lagersaldot innan du ökar kvantiteten
    if (existingItem.qty < item.stock_quantity) {
      existingItem.qty += 1;
      existingItem.total = existingItem.qty * existingItem.price;
    } else {
      alert("Du kan inte lägga till fler produkter än vad som finns i lager.");
      return; // Avbryt om lagersaldot är överskridet
    }
  } else {
    if (item.qty <= item.stock_quantity) {
      item.total = item.qty * item.price;
      cart.push(item);
    } else {
      alert("Du kan inte lägga till fler produkter än vad som finns i lager.");
      return; // Avbryt om lagersaldot är överskridet
    }
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  console.log("Cart after adding item:", cart);

  // Anropa funktionen direkt
  renderCartInOffcanvas();
}
function renderCartInOffcanvas(): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
  const cartContainer = document.getElementById("cart-offcanvas-body");
  const checkoutButton = document.getElementById("go-to-checkout");

  if (!cartContainer) {
    console.error("Cart container element not found");
    return;
  }

  cartContainer.innerHTML = ""; // Rensa tidigare innehåll

  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>Din varukorg är tom.</p>";

    // Dölj "Gå till kassan"-knappen om varukorgen är tom
    if (checkoutButton) checkoutButton.style.display = "none";
    return;
  }

  // Rendera produkterna i varukorgen
  cart.forEach((item, index) => {
    cartContainer.innerHTML += `
      <div class="cart-item mb-3 d-flex align-items-center" data-index="${index}">
        <img src="https://www.bortakvall.se${item.thumbnail}" alt="${item.name}" class="cart-item-thumbnail me-3">
        <div class="flex-grow-1">
          <h5>${item.name}</h5>
          <p><strong>Styckpris:</strong> ${item.price} kr</p>
          <p><strong>Pris:</strong> ${item.total} kr</p> <!-- Här ska totalpris för produkten visas -->
          <p><strong>I lager:</strong> ${item.stock_status}</p>
          <div class="d-flex align-items-center">
            <button class="btn btn-secondary btn-sm decrease-quantity" data-index="${index}">-</button>
            <span class="mx-2">${item.qty}</span>
            <button class="btn btn-secondary btn-sm increase-quantity" data-index="${index}">+</button>
          </div>
        </div>
        <button class="btn btn-danger btn-sm remove-from-cart ms-3" data-index="${index}">Ta bort</button>
      </div>`;
  });

  // Lägg till totalbelopp längst ner i offcanvas
  const totalAmount = calculateCartTotal(cart);
  cartContainer.innerHTML += `
    <div class="cart-total mt-3">
      <h5>Total: ${totalAmount} kr</h5>
    </div>`;

  // Visa "Gå till kassan"-knappen om varukorgen inte är tom
  if (checkoutButton) checkoutButton.style.display = "block";

  // Lägg till eventlyssnare för minusknappar
  const decreaseButtons = cartContainer.querySelectorAll<HTMLButtonElement>(".decrease-quantity");
  decreaseButtons.forEach((button) => {
    button.addEventListener("click", (event: Event) => {
      const target = event.currentTarget as HTMLButtonElement;
      const index = Number(target.dataset.index!);
      updateCartQuantity(index, -1);
    });
  });

  // Lägg till eventlyssnare för plusknappar
  const increaseButtons = cartContainer.querySelectorAll<HTMLButtonElement>(".increase-quantity");
  increaseButtons.forEach((button) => {
    button.addEventListener("click", (event: Event) => {
      const target = event.currentTarget as HTMLButtonElement;
      const index = Number(target.dataset.index!);
      updateCartQuantity(index, 1);
    });
  });

  // Lägg till eventlyssnare för ta bort-knappar
  const removeButtons = cartContainer.querySelectorAll<HTMLButtonElement>(".remove-from-cart");
  removeButtons.forEach((button) => {
    button.addEventListener("click", (event: Event) => {
      const target = event.currentTarget as HTMLButtonElement;
      const index = Number(target.dataset.index!);
      removeFromCart(index);
    });
  });
}


// Funktion för att ta bort produkt från varukorgen
function removeFromCart(index: number) {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");

  // Kontrollera om varukorgen är tom eller om indexet är ogiltigt
  if (cart.length === 0 || !cart[index]) {
    console.error("Ogiltigt index eller varukorgen är tom.");
    return; // Om indexet inte finns i varukorgen eller varukorgen är tom, gör inget
  }

  // Ta bort produkten vid det angivna indexet
  cart.splice(index, 1);

  // Spara tillbaka den uppdaterade varukorgen till localStorage
  localStorage.setItem("cart", JSON.stringify(cart));

  // Uppdatera varukorgsvyn
  renderCartInOffcanvas();

  console.log("Produkt borttagen från varukorgen.");
}

// Funktion för att uppdatera kvantitet i varukorgen
function updateCartQuantity(index: number, change: number): void {
  const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");

  if (cart[index]) {
    // Kontrollera om lagret tillåter ökning
    if (change > 0 && cart[index].qty >= cart[index].stock_quantity) {
      alert(`Du kan inte lägga till fler än ${cart[index].stock_status} av ${cart[index].name}`);
      return;
    }

    cart[index].qty += change;

    // Uppdatera totalpris för produkten
    cart[index].total = cart[index].qty * cart[index].price;

    // Om antalet blir 0 eller mindre, ta bort produkten från varukorgen
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }

    // Spara den uppdaterade varukorgen i localStorage
    localStorage.setItem("cart", JSON.stringify(cart));

    // Uppdatera varukorgsvyn
    renderCartInOffcanvas();
  } else {
    console.error("Ogiltigt index för att uppdatera varukorgens produkt");
  }
}

  // Se till att varukorgen renderas vid sidladdning
document.addEventListener("DOMContentLoaded", () => {
  renderCartInOffcanvas();
});
  
  
  document.addEventListener("DOMContentLoaded", () => {
    const checkoutButton = document.getElementById("go-to-checkout");
  
    if (checkoutButton) {
      checkoutButton.addEventListener("click", () => {
        console.log("Knappen klickades!");
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  
        if (cart.length > 0) {
          console.log("Navigerar till Kassavy.html");
          window.location.href = "Kassavy.html";
        } else {
          alert("Din varukorg är tom. Lägg till produkter först.");
        }
      });
    } else {
      console.error("Knappen 'go-to-checkout' hittades inte.");
    }
  });
  const observer = new MutationObserver(() => {
    const checkoutButton = document.getElementById("go-to-checkout");
    if (checkoutButton) {
      checkoutButton.addEventListener("click", () => {
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
        if (cart.length > 0) {
          window.location.href = "Kassavy.html";
        } else {
          alert("Din varukorg är tom. Lägg till produkter först.");
        }
      });
      observer.disconnect(); // Stänger av observatören när knappen har blivit tillagd
    }
  });
  
  observer.observe(document.body, { childList: true, subtree: true });

  