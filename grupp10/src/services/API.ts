// Importera relevanta gränssnitt från order.ts och productData.ts
import { Product } from '../models/productData';  
import { Order } from '../models/order';

// Bas-URL för API
const API_BASE_URL = 'https://www.bortakvall.se/api/v2';

// Funktion för att hämta alla produkter
export async function getProducts(): Promise<Product[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/products`); // Hämta data från API med GET-förfrågan
        if (!response.ok) {
            const errorDetails = await response.json();
            throw new Error(`Kunde inte hämta produkter. Status: ${response.status}, ${JSON.stringify(errorDetails)}`);
        }
        return await response.json(); // Returnera svar från API som JSON (en lista med produkter)
    } catch (error: unknown) {
        // Typa om error till Error för att få åtkomst till message
        if (error instanceof Error) {
            console.error('Fel vid hämtning av produkter:', error.message);
        } else {
            console.error('Okänt fel vid hämtning av produkter:', error);
        }
        return []; // Returnera en tom lista om det blir ett fel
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
            throw new Error(`Kunde inte lägga beställningen. Status: ${response.status}, ${JSON.stringify(errorDetails)}`);
        }

        return await response.json(); // Returnera svar från API (den skapade beställningen)
    } catch (error: unknown) {
        // Typa om error till Error för att få åtkomst till message
        if (error instanceof Error) {
            console.error('Fel vid placering av beställning:', error.message);
        } else {
            console.error('Okänt fel vid placering av beställning:', error);
        }
        return null; // Returnera null om något går fel
    }
}