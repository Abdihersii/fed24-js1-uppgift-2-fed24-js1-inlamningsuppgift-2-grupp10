"use strict";
// Defining the Product 
Object.defineProperty(exports, "__esModule", { value: true });
exports.productItem = void 0;
exports.getProductCount = getProductCount;
// PRODUCTS DATA !!
exports.productItem = [
    {
        id: "1",
        name: "Elegance", //Name of the product
        price: 4999,
        description: "En kort beskrivning av ÉLÉGANCE. Perfekt för sofistikerade hem.", // Product description
        imageUrl: "./images/Image_1.jpeg", // Product's image
        lagerStatus: 4
    },
    // The first product 
    {
        id: "2",
        name: "Montmarte", //Name of the product
        price: 6499,
        description: "En kort beskrivning av MONTMARTRE. Elegant och stilren design.", // Product description
        imageUrl: "./images/Image_2.jpeg", // Product's image
        lagerStatus: 3
    },
    // The second product 
    {
        id: "3",
        name: "Versailles", //Name of the product
        price: 3299,
        description: "En kort beskrivning av VERSAILLES. Klassisk och tidlös design.", // Product description
        imageUrl: "./images/Image_3.jpeg", // Product's image
        lagerStatus: 8
    },
    // The third product 
    {
        id: "4",
        name: "Provence", //Name of the product
        price: 4499,
        description: "En kort beskrivning av PROVENCE. Inspirerad av den franska landsbygden.", // Product description
        imageUrl: "./images/Image_4.jpeg", // Product's image
        lagerStatus: 10
    },
    // The fourth product 
    {
        id: "5",
        name: "Parasienne", //Name of the product
        price: 7499,
        description: "En kort beskrivning av PARISIENNE. Fransk elegans i varje detalj.", // Product description
        imageUrl: "./images/Image_5.jpeg", // Product's image
        lagerStatus: 7
    },
    // The fifth product 
    {
        id: "6",
        name: "Chique", //Name of the product
        price: 4999,
        description: "En kort beskrivning av CHIQUE. Modern och sofistikerad design.", // Product description
        imageUrl: "./images/Image_6.png", // Product's image
        lagerStatus: 12
    }
    // The sixth product 
];
// FUNKTIONEN (getProductCount) som räknar antalet produkter i produktlistan och returnerar en dynamisk text.
function getProductCount(products) {
    return "Visar ".concat(products.length, " produkter"); // Dynamisk text för antal produkter
}
