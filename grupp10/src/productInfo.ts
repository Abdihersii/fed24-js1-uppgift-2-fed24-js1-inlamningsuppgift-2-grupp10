
import { getProductById } from "./services/API";
import "./style/Style.css";

// Renderar produktdetaljer
async function renderProductDetails(): Promise<void> {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  const productDetailsElement = document.getElementById('product-details');
  if (!productDetailsElement) {
    console.error("Elementet 'product-details' kunde inte hittas.");
    return;
  }

  if (!productId) {
    productDetailsElement.innerHTML = '<p>Produkt-id saknas</p>';
    return;
  }

  try {
    const product = await getProductById(productId);
    productDetailsElement.innerHTML = `
      <div class="col-md-6">
        <img src="https://www.bortakvall.se/${product.images.large}" class="img-fluid" alt="${product.name}">
      </div>
      <div class="col-md-6">
        <h1 class="text-dark">${product.name}</h1>
        <p class="fw-bold text-dark">Pris: ${product.price} kr</p>
        <p class="text-muted">Lagerstatus: ${product.stock_status} (Antal: ${product.stock_quantity})</p>
        <p>${product.description}</p>
        <button class="btn btn-dark add-to-cart" 
          data-id="${product.id}" data-name="${product.name}" 
          data-price="${product.price}" data-thumbnail="${product.images.thumbnail}"
          data-stock-quantity="${product.stock_quantity}" data-stock-status="${product.stock_status}">
          Lägg i varukorg
        </button>
      </div>
    `;

    setupAddToCartButtons();
  } catch (error) {
    console.error("Fel vid rendering av produktdetaljer:", error);
    productDetailsElement.innerHTML = '<p>Kunde inte hämta produktdetaljer.</p>';
  }
}

// Funktion för att hantera varukorgsknappar
function setupAddToCartButtons(): void {
  const buttons = document.querySelectorAll('.add-to-cart');
  buttons.forEach(button => {
    button.addEventListener('click', (event) => {
      const target = event.currentTarget as HTMLElement;
      console.log(`Produkt ${target.dataset?.id} har lagts till i varukorgen.`);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderProductDetails().catch(error => console.error("Fel vid initiering av sidan:", error));
});
