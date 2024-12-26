"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var productList_1 = require("./models/productList"); // Importera produktlistan
var productData_1 = require("./models/productData"); // Importera produktdata
var cartItem_1 = require("./models/cartItem"); // Importera varukorgsfunktioner
var cart = JSON.parse(localStorage.getItem('cart') || '[]'); // Hämta varukorgen från LocalStorage
// Funktion för att visa produktlistan på sidan
function renderProductList() {
    var productListElement = document.getElementById('product-list');
    productListElement.innerHTML = (0, productList_1.ProductList)(); // Använd ProductList-funktionen för att generera HTML
    addEventListeners(); // Lägg till event listeners för knapparna
}
// Funktion för att lägga till produkt i varukorgen
function addToCart(productId) {
    var product = productData_1.productItem.find(function (p) { return p.id === productId; });
    if (!product)
        return; // Om produkten inte finns, gör ingenting
    var cartItem = cart.find(function (item) { return item.productId === productId; });
    if (cartItem) {
        cartItem.quantity += 1; // Om produkten finns, öka antalet
        cartItem.total = cartItem.quantity * cartItem.price; // Uppdatera totalen för produkten
    }
    else {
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
function updateCartSummary() {
    var cartTotalElement = document.getElementById('cart-total');
    var total = (0, cartItem_1.calculateCartTotal)(cart);
    cartTotalElement.textContent = "Total: ".concat(total, " kr");
}
function renderCart() {
    var cartElement = document.getElementById('cart');
    cartElement.innerHTML = cart.map(function (item) { return "\n    <div class=\"cart-item\">\n      <p>".concat(item.name, "</p>\n      <p>Pris: ").concat(item.price, " kr</p>\n      <input type=\"number\" value=\"").concat(item.quantity, "\" min=\"1\" class=\"update-quantity\" data-id=\"").concat(item.productId, "\">\n      <button class=\"remove-item\" data-id=\"").concat(item.productId, "\">Ta bort</button>\n      <p>Total: ").concat(item.total, " kr</p>\n    </div>\n  "); }).join('');
    attachCartEventListeners();
}
function attachCartEventListeners() {
    document.querySelectorAll('.update-quantity').forEach(function (input) {
        input.addEventListener('change', function (event) {
            var inputElement = event.target;
            var productId = inputElement.dataset.id;
            var newQuantity = parseInt(inputElement.value);
            updateCartItemQuantity(productId, newQuantity);
        });
    });
    document.querySelectorAll('.remove-item').forEach(function (button) {
        button.addEventListener('click', function (event) {
            var productId = event.target.dataset.id;
            removeCartItem(productId);
        });
    });
}
function updateCartItemQuantity(productId, newQuantity) {
    var cartItem = cart.find(function (item) { return item.productId === productId; });
    if (cartItem) {
        cartItem.quantity = newQuantity;
        cartItem.total = cartItem.quantity * cartItem.price;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartSummary();
        renderCart();
    }
}
function removeCartItem(productId) {
    cart = cart.filter(function (item) { return item.productId !== productId; });
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartSummary();
    renderCart();
}
// Lägg till event listeners på knapparna
function addEventListeners() {
    document.querySelectorAll('.add-to-cart').forEach(function (button) {
        button.addEventListener('click', function (event) {
            var productId = event.currentTarget.dataset.id;
            addToCart(productId);
        });
    });
}
// Initiera produktlistan och varukorgens sammanfattning
document.addEventListener('DOMContentLoaded', function () {
    renderProductList();
    updateCartSummary();
    renderCart();
});
