// Importera relevanta gränssnitt från order.ts och productData.ts
import { Product } from '../models/productData';  
import { Order } from '../models/order';

// Bas-URL för API
const API_BASE_URL = 'https://www.bortakvall.se/api/v2';

interface productApiRespond {
  data: Product[]; // Produkterna finns här
}

export async function getProducts(): Promise<Product[]> {
  try {
      console.log('Fetching products...');  // Första logg för att se om funktionen körs
      const response = await fetch(`${API_BASE_URL}/products`);
      if (!response.ok) {
          const errorDetails = await response.json();
          throw new Error(`Kunde inte hämta produkter. Status: ${response.status}, ${JSON.stringify(errorDetails)}`);
      }

      const result: productApiRespond = await response.json();
      console.log('Produkter hämtade:', result.data); // Logga data

      return result.data;
  } catch (error: unknown) {
      if (error instanceof Error) {
          console.error('Fel vid hämtning av produkter:', error.message);
      } else {
          console.error('Okänt fel vid hämtning av produkter:', error);
      }
      return []; // Returnera en tom array vid fel
  }
}

export async function getProductById(productId: string): Promise<Product> {
  try {
      const response = await fetch(`${API_BASE_URL}/products/${productId}`);
      
      // Kontrollera om svaret är ok
      if (!response.ok) {
          const errorDetails = await response.json();
          throw new Error(`Kunde inte hämta produkt. Status: ${response.status}, ${JSON.stringify(errorDetails)}`);
      }
      
      // Extrahera data från svaret
      const responseData = await response.json();
      const productData = responseData.data; // Hämta produktdata från "data" attributet
      
      // Kontrollera om produktdata finns
      if (!productData || !productData.id) {
          throw new Error('Produktdata saknas eller är ogiltig.');
      }

      console.log("API Response for Product:", productData);
      return productData;
  } catch (error: unknown) {
      // Förbättrad felhantering
      if (error instanceof Error) {
          console.error('Fel vid hämtning av produkt:', error.message);
      } else {
          console.error('Okänt fel vid hämtning av produkt:', error);
      }
      throw error; // Kasta vidare felet för att hantera det på annan plats
  }
}

// Funktion för att placera en beställning
export async function placeOrder(order: Order): Promise<Order | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/72/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      const errorDetails = await response.json();
      throw new Error(
        `Kunde inte lägga beställningen. Status: ${response.status}, ${JSON.stringify(errorDetails)}`
      );
    }

    const responseBody = await response.json();

    // Extrahera ordern från `data` i svaret
    const orderResponse: Order = responseBody.data;
    console.log('Beställning lagd:', orderResponse);
    return orderResponse;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('Fel vid placering av beställning:', error.message);
    } else {
      console.error('Okänt fel vid placering av beställning:', error);
    }
    return null;
  }
}