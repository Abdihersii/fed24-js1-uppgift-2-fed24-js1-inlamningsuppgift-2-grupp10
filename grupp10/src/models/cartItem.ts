
// Det representera varje artikel i varukorgen och beräkna den totala kostnaden för varukorgen och ordern...

export interface CartItem {
    productId: string;    //  ID för produkten
    thumbnail: string
    name: string;         // Produktens namn
    price: number;        // Produktens pris
    quantity: number;     // Antalet produkter som användaren vill köpa
    total: number;        // Totalpris .... pris * quantity 
  }

  

  export function calculateItemTotal(cartItem: CartItem): number {
    return cartItem.price * cartItem.quantity;
}

export function calculateCartTotal(cartItems: CartItem[]): number {
    return cartItems.reduce((total, item) => total + calculateItemTotal(item), 0);
}