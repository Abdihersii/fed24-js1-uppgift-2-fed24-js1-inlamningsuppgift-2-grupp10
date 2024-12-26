
import { productItem, getProductCount, Product } from './productData'; // Importera produktdata och hjälpmetoder

// Funktion för att returnera produktlistan som HTML
export const ProductList = () => {
  return `
    <h2>${getProductCount(productItem)} produkter tillgängliga</h2>
    <div class="products">
      ${productItem
        .map(
          (product: Product) => `
        <div class="product" key="${product.id}">
          <img src="${product.imageUrl}" alt="${product.name}" class="product-image" />
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <p>Pris: ${product.price} SEK</p>
          <button class="add-to-cart" data-id="${product.id}">Lägg till i varukorgen</button>
        </div>
      `
        )
        .join('')}
    </div>
  `;
};
