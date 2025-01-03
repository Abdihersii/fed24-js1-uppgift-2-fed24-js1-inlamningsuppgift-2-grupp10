import { calculateCartTotal, CartItem } from './cartItem';  // Importera CartItem

export interface Order {
  id?: any;              // Markera id som ett valfritt fält
  name: string;          // Kundens namn
  address: string;       // Adress
  postalCode: string;    // Postnummer
  city: string;          // Stad
  phone: string;         // Telefonnummer
  email: string;         // E-postadress
  orderItems: CartItem[];// Lista av varukorg
  orderTotal: number;    // Total summa 
}

export function createOrder(
  name: string,
  address: string,
  postalCode: string,
  city: string,
  phone: string,
  email: string,
  cartItems: CartItem[]
): Order | null {  // Returnerar null om lagerstatus inte är bra
  // Kontrollera om alla produkter i varukorgen är i lager
  const outOfStockItems = cartItems.filter(item => item.stock_status === 'outofstock');

  if (outOfStockItems.length > 0) {
    // Om det finns varor som inte är i lager, returnera null eller ge feedback till användaren
    console.warn("En eller flera produkter är slut i lager:", outOfStockItems);
    return null;  // Detta kan ersättas med ett meddelande till användaren
  }

  const orderTotal = calculateCartTotal(cartItems);
  return {
    name,
    address,
    postalCode,
    city,
    phone,
    email,
    orderItems: cartItems,
    orderTotal
  };
}


