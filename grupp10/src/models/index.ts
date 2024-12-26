// Iterate through the productItem array and log product details 


import { productItem } from "./productData";

productItem.forEach((product) => {
    console.log(
         `ID: ${product.id}, Name: ${product.name}, Price: ${product.price}, 
        Description: ${product.description}, Image: ${product.imageUrl}, Lager Status: ${product.lagerStatus}` 
    );

});


