


import { ProductList } from './models/productList'; // Importera produktlistan
import { productItem, Product } from './models/productData'; // Importera produktdata
import { CartItem, calculateCartTotal } from './models/cartItem'; // Importera varukorgsfunktioner

let cart: CartItem[] = JSON.parse(localStorage.getItem('cart') || '[]'); // Hämta varukorgen från LocalStorage

// Funktion för att visa produktlistan på sidan
function renderProductList(): void {
  const productListElement = document.getElementById('product-list')!;
  productListElement.innerHTML = ProductList(); // Använd ProductList-funktionen för att generera HTML
  addEventListeners(); // Lägg till event listeners för knapparna
}

// Funktion för att lägga till produkt i varukorgen
function addToCart(productId: string): void {
  const product = productItem.find(p => p.id === productId);
  if (!product) return; // Om produkten inte finns, gör ingenting

  const cartItem = cart.find(item => item.productId === productId);
  if (cartItem) {
    cartItem.quantity += 1; // Om produkten finns, öka antalet
    cartItem.total = cartItem.quantity * cartItem.price; // Uppdatera totalen för produkten
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      total: product.price
    });
  }

  // Spara varukorgen i LocalStorage
  localStorage.setItem('cart', JSON.stringify(cart));

  // Uppdatera varukorgens sammanfattning
  updateCartSummary();
}

// Funktion för att uppdatera varukorgens sammanfattning
function updateCartSummary(): void {
  const cartTotalElement = document.getElementById('cart-total')!;
  const total = calculateCartTotal(cart);
  cartTotalElement.textContent = total.toString();
}

// Lägg till event listeners på knapparna
function addEventListeners(): void {
  document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', (event) => {
      const productId = (event.target as HTMLButtonElement).dataset.id!;
      addToCart(productId);
    });
  });
}

// Initiera produktlistan och varukorgens sammanfattning
renderProductList();
updateCartSummary();
