"use strict";
// Det representera varje artikel i varukorgen och beräkna den totala kostnaden för varukorgen och ordern...
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateItemTotal = calculateItemTotal;
exports.calculateCartTotal = calculateCartTotal;
function calculateItemTotal(cartItem) {
    return cartItem.price * cartItem.quantity;
}
function calculateCartTotal(cartItems) {
    return cartItems.reduce(function (total, item) { return total + calculateItemTotal(item); }, 0);
}
