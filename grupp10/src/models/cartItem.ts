export interface CartItem {
  product_id: string;
  name: string;
  price: number;  // Styckpris
  qty: number;  // Antal
  total: number;  // Totalt pris (total för alla enheter i varukorgen)
  stock_quantity: number;
  stock_status: string;
  item_price: number;  // Samma som price, kan användas för orderhantering
  item_total: number;  // Totalt för en produkt (item_price * quantity)
  images: {
    thumbnail: string;
    large: string;
  };
  thumbnail: string; // Alias för images.thumbnail
}

// Funktion för att beräkna item_total för en produkt (item_price * quantity)
export function calculateItemTotal(cartItem: CartItem): number {
  cartItem.item_total = cartItem.item_price * cartItem.qty; // Beräknar item_total
  return cartItem.item_total;
}

// Funktion för att beräkna totalen för hela varukorgen (order_total)
export function calculateCartTotal(cartItems: CartItem[]): number {
  return cartItems.reduce((total, item) => total + calculateItemTotal(item), 0); // Summerar alla item_total för varukorgen
}

// Funktion för att visa lagerstatus (kan anpassas för att kontrollera om det finns tillräckligt med kvantitet)
export function getStockQuantity(cartItem: CartItem): string {
  return `Lagerstatus: ${cartItem.stock_status === 'instock' ? cartItem.qty : 0} i lager`; // Visar om lagret är tillräckligt
}
