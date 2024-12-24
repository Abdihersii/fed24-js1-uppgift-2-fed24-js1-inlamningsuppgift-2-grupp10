
// order.ts .. innehåller all info. som behövs för en order .. Kundens info. + listan över varukorgens + total summan

import { calculateCartTotal, CartItem } from './cartItem';  // Importera cartItem


export interface Order {
  name: string;           // Kundens namn
  address: string;        //  adress
  postalCode: string;     //  postnummer
  city: string;           //  stad
  phone: string;          //  telefonnummer
  email: string;          //  e-postadress
  orderItems: CartItem[]; // Lista av varukorg
  orderTotal: number;     // Total summa 
}


export function createOrder(
  name: string,
  address: string,
  postalCode: string,
  city: string,
  phone: string,
  email: string,
  cartItems: CartItem[]
): Order {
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


