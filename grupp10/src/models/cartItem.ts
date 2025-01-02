export interface CartItem {
  thumbnail: any;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
  stock_quantity: number;
  stock_status: string;
  images: {
    thumbnail: string;
    large: string;
  };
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
