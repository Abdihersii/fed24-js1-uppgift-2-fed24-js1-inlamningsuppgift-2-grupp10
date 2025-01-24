import { calculateCartTotal, CartItem } from './cartItem';  // Importera CartItem

export interface Order {
  id?: any;                          // Markera id som ett valfritt fält
  customer_first_name: string;       // Förnamn
  customer_last_name: string;        // Efternamn
  customer_address: string;          // Adress
  customer_postcode: string;         // Postnummer
  customer_city: string;             // Stad
  customer_phone: string;            // Telefonnummer
  customer_email: string;            // E-postadress
  order_items: CartItem[];           // Lista av varukorg
  order_total: number;               // Total summa 
}

export function createOrder(
  firstName: string, 
  lastName: string, 
  address: string, 
  postalCode: string, 
  city: string, 
  phone: string, 
  email: string, 
  cartItems: CartItem[]
): Order | null {  
  // Kontrollera om alla produkter i varukorgen är i lager
  const outOfStockItems = cartItems.filter(item => item.stock_status === 'outofstock');

  if (outOfStockItems.length > 0) {
    // Om det finns varor som inte är i lager, returnera null eller ges feedback till användaren
    console.warn("En eller flera produkter är slut i lager:", outOfStockItems);
    return null;  
  }

  const orderTotal = calculateCartTotal(cartItems);
  return {
    customer_first_name: firstName,
    customer_last_name: lastName,
    customer_address: address,
    customer_postcode: postalCode,
    customer_city: city,
    customer_phone: phone,
    customer_email: email,
    order_items: cartItems,
    order_total: orderTotal
  };
}
