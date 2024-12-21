
// Defining the Product 

interface Product {
    id: string;
    name: string;
    price: number;
    description: string;
    imageUrl: string;
    lagerStatus: number;
}
      
// PRODUCTS DATA !!

 export const productItem : Product[]  = [

{
    id: "1",
    name: "Elegance", //Name of the product
    price: 4999,
    description: "Elegant valnötsstol med sofistikerad design och högkvalitativ finish", // Product description
    imageUrl: "./images/Image_1.jpeg", // Product's image
    lagerStatus: 4
},

// The first product 


{
    id: "2",
    name: "Montmarte", //Name of the product
    price: 6499,
    description: "Elegant valnötsstol med sofistikerad design och högkvalitativ finish", // Product description
    imageUrl: "./images/Image_2.jpeg", // Product's image
    lagerStatus: 3
},

// The second product 


{
    id: "3",
    name: "Versailles", //Name of the product
    price: 3299,
    description: "Elegant valnötsstol med sofistikerad design och högkvalitativ finish", // Product description
    imageUrl: "./images/Image_3.jpeg", // Product's image
    lagerStatus: 8
},

// The third product 


{
    id: "4",
    name: "Provence", //Name of the product
    price: 4499,
    description: "Elegant valnötsstol med sofistikerad design och högkvalitativ finish", // Product description
    imageUrl: "./images/Image_4.jpeg", // Product's image
    lagerStatus: 10
},

// The fourth product 



{
    id: "5",
    name: "Parasienne", //Name of the product
    price: 7499,
    description: "Elegant valnötsstol med sofistikerad design och högkvalitativ finish", // Product description
    imageUrl: "./images/Image_5.jpeg", // Product's image
    lagerStatus: 7
},

// The fifth product 



{
    id: "6",
    name: "Chique", //Name of the product
    price: 4999,
    description: "Elegant valnötsstol med sofistikerad design och högkvalitativ finish", // Product description
    imageUrl: "./images/Image_6.png", // Product's image
    lagerStatus: 12
}

// The sixth product 


];


// FUNKTIONEN (getProductCount) som räknar antalet produkter i produktlistan och returnerar en dynamisk text.

export function getProductCount(products: Product[]): string {
    return `Visar ${products.length} produkter`;   // Dynamisk text för antal produkter
  }
  
  