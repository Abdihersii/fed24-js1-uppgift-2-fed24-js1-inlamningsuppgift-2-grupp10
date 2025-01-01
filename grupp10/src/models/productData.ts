// Defining the Product
export interface Product {
  id: string;
  name: string;
  price: number;
  images: {
    large: string;  // För produktlistan
    thumbnail: string;  // För varukorgen
  };
  stockStatus: string;  // "instock" eller "outofstock"
}

// FUNKTIONEN (getProductCount) som räknar antalet produkter i produktlistan och returnerar en dynamisk text
export function getProductCount(products: Product[]): string {
  // Räkna antalet produkter som är i lager
  const inStockCount = products.filter(product => product.stockStatus === "instock").length;
  return `Visar ${products.length} produkter varav ${inStockCount} är i lager`;
}

// Funktion för att sortera produkter efter namn
export function sortProductsByName(products: Product[]): Product[] {
  return products.sort((a, b) => a.name.localeCompare(b.name));  // Sorterar efter namn
}
