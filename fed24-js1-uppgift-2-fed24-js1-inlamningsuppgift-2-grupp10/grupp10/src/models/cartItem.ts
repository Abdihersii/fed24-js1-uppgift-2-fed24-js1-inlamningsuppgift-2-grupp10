export interface CartItem {
  productId: string;    // ID för produkten
  thumbnail: string;
  name: string;         // Produktens namn
  price: number;        // Produktens pris
  quantity: number;     // Antalet produkter som användaren vill köpa
  total: number;        // Totalpris .... pris * quantity 
  stock_status: string; // Lagerstatus: "instock" eller "outofstock"
}

export function calculateItemTotal(cartItem: CartItem): number {
  // Beräkna totalpriset för en produkt (antal * pris)
  return cartItem.price * cartItem.quantity;
}

export function calculateCartTotal(cartItems: CartItem[]): number {
  // Beräkna totalen för hela varukorgen
  return cartItems.reduce((total, item) => total + calculateItemTotal(item), 0);
}

// Funktion för att visa lagerstatus
export function getStockQuantity(cartItem: CartItem): string {
  return `Lagerstatus: ${cartItem.stock_status === 'instock' ? cartItem.quantity : 0} i lager`;
}
