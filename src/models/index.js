// Iterate through the productItem array and log product details 
productItem.forEach(function (product) {
    console.log("ID: ".concat(product.id, ", Name: ").concat(product.name, ", Price: ").concat(product.price, ", \n        Description: ").concat(product.description, ", Image: ").concat(product.imageUrl, ", Lager Status: ").concat(product.lagerStatus));
});
