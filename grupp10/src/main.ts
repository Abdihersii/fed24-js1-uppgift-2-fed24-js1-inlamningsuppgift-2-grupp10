<<<<<<< HEAD
import './style/style.css';
=======
import { ProductList } from './models/productList'; // Importera produktlistan
import { productItem, Product } from './models/productData'; // Importera produktdata
import { CartItem, calculateCartTotal } from './models/cartItem'; // Importera varukorgsfunktioner
>>>>>>> 7a96e5a

let cart: CartItem[] = JSON.parse(localStorage.getItem('cart') || '[]'); // Hämta varukorgen från LocalStorage

// Funktion för att visa produktlistan på sidan
function renderProductList(): void {
  const productListElement = document.getElementById('product-list')!;
  productListElement.innerHTML = ProductList(); // Använd ProductList-funktionen för att generera HTML
  addEventListeners(); // Lägg till event listeners för knapparna
}

<<<<<<< HEAD
document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  
`
setupCounter(document.querySelector<HTMLButtonElement>('#counter')!)
=======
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

  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartSummary();
  renderCart();
}

// Funktion för att uppdatera varukorgens sammanfattning
function updateCartSummary(): void {
  const cartTotalElement = document.getElementById('cart-total')!;
  const total = calculateCartTotal(cart);
  cartTotalElement.textContent = `Total: ${total} kr`;
}

function renderCart(): void {
  const cartElement = document.getElementById('cart')!;
  cartElement.innerHTML = cart.map(item => `
    <div class="cart-item">
      <p>${item.name}</p>
      <p>Pris: ${item.price} kr</p>
      <input type="number" value="${item.quantity}" min="1" class="update-quantity" data-id="${item.productId}">
      <button class="remove-item" data-id="${item.productId}">Ta bort</button>
      <p>Total: ${item.total} kr</p>
    </div>
  `).join('');
  attachCartEventListeners();
}

function attachCartEventListeners(): void {
  document.querySelectorAll('.update-quantity').forEach(input => {
    input.addEventListener('change', (event) => {
      const inputElement = event.target as HTMLInputElement;
      const productId = inputElement.dataset.id!;
      const newQuantity = parseInt(inputElement.value);
      updateCartItemQuantity(productId, newQuantity);
    });
  });

  document.querySelectorAll('.remove-item').forEach(button => {
    button.addEventListener('click', (event) => {
      const productId = (event.target as HTMLButtonElement).dataset.id!;
      removeCartItem(productId);
    });
  });
}

function updateCartItemQuantity(productId: string, newQuantity: number): void {
  const cartItem = cart.find(item => item.productId === productId);
  if (cartItem) {
    cartItem.quantity = newQuantity;
    cartItem.total = cartItem.quantity * cartItem.price;
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartSummary();
    renderCart();
  }
}

function removeCartItem(productId: string): void {
  cart = cart.filter(item => item.productId !== productId);
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartSummary();
  renderCart();
}

// Lägg till event listeners på knapparna
function addEventListeners(): void {
  document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', (event) => {
      const productId = (event.currentTarget as HTMLAnchorElement).dataset.id!;
      addToCart(productId);
    });
  });
}

// Initiera produktlistan och varukorgens sammanfattning
document.addEventListener('DOMContentLoaded', () => {
  renderProductList();
  updateCartSummary();
  renderCart();
});
>>>>>>> 7a96e5a
