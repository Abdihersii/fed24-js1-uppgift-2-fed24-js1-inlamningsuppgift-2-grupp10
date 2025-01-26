// Interface för produkt
export interface Product {
  description:string; // Beskrivningen är string
  id: string; // Produktens unika ID
  images: {
    thumbnail: string; // Liten bild för snabbvisning
    large: string; // Stor bild för detaljerad visning
  };
  name: string; // Produktens namn
  price: number; // Produktens pris
  stock_status: string; // Lagerstatus, t.ex. "instock" eller "outofstock"
  stock_quantity: number; // Antal produkter i lager
}

// FUNKTIONEN (getProductCount) som räknar antalet produkter i produktlistan och returnerar en dynamisk text
export function getProductCount(products: Product[]): string {
  // Räkna antalet produkter som är i lager
  const inStockCount = products.filter(product => product.stock_status === "instock").length;
  return `Visar ${products.length} produkter varav ${inStockCount} är i lager`;
}

// Funktion för att sortera produkter efter namn
export function sortProductsByName(products: Product[]): Product[] {
  return products.sort((a, b) => a.name.localeCompare(b.name));  // Sorterar efter namn
}
