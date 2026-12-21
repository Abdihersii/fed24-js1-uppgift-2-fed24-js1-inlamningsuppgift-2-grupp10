import { getProducts, getProductById } from "./services/API";
import { calculateCartTotal, CartItem } from "./models/cartItem";
import { getProductCount, Product, sortProductsByName } from "./models/productData";
import "./style/style.css";

const productCountElement = document.getElementById("product-count");
const productListElement = document.getElementById("product-list");
const retryProductsButton = document.getElementById("retry-products") as HTMLButtonElement | null;

const escapeHtml = (value: string | number) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[char]!));

function sanitizeProductDescription(html: string): DocumentFragment {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  const fragment = document.createDocumentFragment();
  const allowedTags = new Set(["P", "BR", "UL", "OL", "LI", "STRONG", "EM", "H3", "H4"]);
  const blockedTags = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "SVG"]);

  const appendSafeNodes = (source: ParentNode, target: ParentNode) => {
    source.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        target.appendChild(document.createTextNode(node.textContent || ""));
        return;
      }
      if (!(node instanceof Element) || blockedTags.has(node.tagName)) return;
      if (allowedTags.has(node.tagName)) {
        const safeElement = document.createElement(node.tagName.toLowerCase());
        target.appendChild(safeElement);
        appendSafeNodes(node, safeElement);
        return;
      }
      appendSafeNodes(node, target);
    });
  };

  appendSafeNodes(parsed.body, fragment);
  return fragment;
}

async function renderProducts(): Promise<void> {
  if (!productCountElement || !productListElement) return;

  productCountElement.textContent = "Laddar sortimentet…";
  productCountElement.dataset.state = "loading";
  productCountElement.setAttribute("aria-busy", "true");
  productListElement.replaceChildren();
  if (retryProductsButton) retryProductsButton.hidden = true;

  try {
    const products = await getProducts();

    if (products.length === 0) {
      productCountElement.textContent = "Inga produkter är tillgängliga just nu.";
      productCountElement.dataset.state = "empty";
      return;
    }

    const sortedProducts = sortProductsByName(products);
    productCountElement.textContent = getProductCount(sortedProducts);
    productCountElement.dataset.state = "ready";

    productListElement.replaceChildren();
    sortedProducts.forEach((product: Product) => {
      const stockStatus = product.stock_status;
      const stockQuantity = product.stock_quantity;
      const normalizedStatus = stockStatus.toLowerCase().replace(/[\s_-]/g, "");
      const isOutOfStock = normalizedStatus === "outofstock" || stockQuantity <= 0;
      const statusLabel = isOutOfStock ? "Slut i lager" : "I lager";
      const imageUrl = new URL(product.images.thumbnail, "https://www.bortakvall.se").href;
      const productName = escapeHtml(product.name);
      const safeImageUrl = escapeHtml(imageUrl);

      productListElement.insertAdjacentHTML("beforeend", `
        <div class="col-lg-4 col-md-6 col-sm-12">
          <article class="card border-0 shadow-sm h-100">
            <img src="${safeImageUrl}" class="card-img-top" alt="${productName}" loading="lazy" decoding="async">
            <div class="card-body d-flex flex-column">
              <h3 class="card-title text-center text-dark h5">${productName}</h3>
              <p class="fw-bold text-center text-dark">Pris: ${escapeHtml(product.price)} kr</p>
              <p class="text-center text-muted">${statusLabel} · ${escapeHtml(stockQuantity)} i lager</p>
              <button type="button" class="btn btn-secondary d-block mx-auto mt-3 read-more"
                data-bs-toggle="modal" data-bs-target="#productModal"
                data-id="${escapeHtml(product.id)}" aria-label="Läs mer om ${productName}">
                Läs mer
              </button>
              <button type="button" class="btn btn-dark d-block mx-auto mt-3 add-to-cart"
                data-id="${escapeHtml(product.id)}" data-name="${productName}"
                data-price="${escapeHtml(product.price)}" data-thumbnail="${escapeHtml(product.images.thumbnail)}"
                data-stock-quantity="${escapeHtml(stockQuantity)}" data-stock-status="${escapeHtml(stockStatus)}"
                aria-label="Lägg ${productName} i varukorgen" ${isOutOfStock ? "disabled" : ""}>
                ${isOutOfStock ? "Slut i lager" : "Lägg i varukorg"}
              </button>
            </div>
          </article>
        </div>`);
    });
    setupAddToCartButtons();
    setupReadMoreButtons();
  } catch {
    productCountElement.textContent = "Kunde inte hämta sortimentet. Kontrollera anslutningen och försök igen.";
    productCountElement.dataset.state = "error";
    if (retryProductsButton) retryProductsButton.hidden = false;
  } finally {
    productCountElement.setAttribute("aria-busy", "false");
  }
}

retryProductsButton?.addEventListener("click", () => {
  void renderProducts();
});

document.addEventListener("DOMContentLoaded", () => {
  void renderProducts();
  renderCartInOffcanvas();
});

function setupReadMoreButtons(): void {
  document.querySelectorAll(".read-more").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const target = event.currentTarget as HTMLButtonElement;
      const productId = target.dataset.id!;
      const modalStatus = document.getElementById("modalProductStatus");
      if (modalStatus) {
        modalStatus.hidden = false;
        modalStatus.dataset.state = "loading";
        modalStatus.textContent = "Laddar produktinformation…";
      }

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
        if (modalImage) {
          modalImage.src = new URL(product.images.large, "https://www.bortakvall.se").href;
          modalImage.alt = product.name;
        }
        if (modalDescription) modalDescription.replaceChildren(sanitizeProductDescription(product.description));
        if (modalPrice) modalPrice.textContent = `Pris: ${product.price} kr`;

        // Hantera lagerstatus med färg
        if (modalStock) {
          const stockStatusElement = modalStock as HTMLElement;
          const normalizedStatus = product.stock_status.toLowerCase().replace(/[\s_-]/g, "");
          const isOutOfStock = normalizedStatus === "outofstock" || product.stock_quantity <= 0;
          stockStatusElement.textContent = isOutOfStock
            ? "Slut i lager"
            : `I lager · ${product.stock_quantity} st`;

          // Lägg till färg beroende på lagerstatus
          stockStatusElement.classList.remove("in-stock", "out-of-stock");
          stockStatusElement.classList.add(isOutOfStock ? "out-of-stock" : "in-stock");
        }
        if (modalStatus) modalStatus.hidden = true;
      } catch (error) {
        console.error("Fel vid hämtning av produkt:", error);
        if (modalStatus) {
          modalStatus.dataset.state = "error";
          modalStatus.textContent = "Kunde inte hämta produktens detaljer. Kontrollera anslutningen och försök igen.";
          modalStatus.hidden = false;
        }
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
    if (checkoutButton) checkoutButton.hidden = true;
    return;
  }

  // Rendera produkterna i varukorgen
  cart.forEach((item, index) => {
    const itemName = escapeHtml(item.name);
    const stockText = item.stock_quantity > 0 ? `I lager · ${escapeHtml(item.stock_quantity)} st` : "Slut i lager";
    cartContainer.innerHTML += `
      <div class="cart-item mb-3 d-flex align-items-center" data-index="${index}">
        <img src="https://www.bortakvall.se${escapeHtml(item.thumbnail)}" alt="${itemName}" class="cart-item-thumbnail me-3">
        <div class="flex-grow-1">
          <h5>${itemName}</h5>
          <p><strong>Styckpris:</strong> ${escapeHtml(item.price)} kr</p>
          <p><strong>Pris:</strong> ${escapeHtml(item.total)} kr</p>
          <p>${stockText}</p>
          <div class="d-flex align-items-center">
            <button type="button" class="btn btn-secondary btn-sm decrease-quantity" data-index="${index}" aria-label="Minska antal ${itemName}">−</button>
            <span class="mx-2" aria-label="Antal">${escapeHtml(item.qty)}</span>
            <button type="button" class="btn btn-secondary btn-sm increase-quantity" data-index="${index}" aria-label="Öka antal ${itemName}">+</button>
          </div>
        </div>
        <button type="button" class="btn btn-danger btn-sm remove-from-cart ms-3" data-index="${index}" aria-label="Ta bort ${itemName} från varukorgen">Ta bort</button>
      </div>`;
  });

  // Lägg till totalbelopp längst ner i offcanvas
  const totalAmount = calculateCartTotal(cart);
  cartContainer.innerHTML += `
    <div class="cart-total mt-3">
      <h5>Summa: ${escapeHtml(totalAmount)} kr</h5>
    </div>`;

  // Visa "Gå till kassan"-knappen om varukorgen inte är tom
  if (checkoutButton) checkoutButton.hidden = false;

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
  const checkoutButton = document.getElementById("go-to-checkout");
  checkoutButton?.addEventListener("click", () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    if (cart.length > 0) window.location.href = "Kassavy.html";
  });
});
