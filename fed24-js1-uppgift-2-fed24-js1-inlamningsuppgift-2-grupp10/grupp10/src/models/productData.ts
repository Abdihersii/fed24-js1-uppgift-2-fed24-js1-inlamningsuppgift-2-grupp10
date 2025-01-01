
// Defining the Product 
export interface Product {
    id: string;
    name: string;
    price: number;
    images: {
      large: string;  // För produktlistan
      thumbnail: string;  // För varukorgen
    };
    stockStatus: string;
  }

// FUNKTIONEN (getProductCount) som räknar antalet produkter i produktlistan och returnerar en dynamisk text.

export function getProductCount(products: Product[]): string {
    return `Visar ${products.length} produkter`;   // Dynamisk text för antal produkter
  }
  
  