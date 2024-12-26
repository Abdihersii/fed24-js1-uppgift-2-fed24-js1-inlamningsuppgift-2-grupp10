"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductList = void 0;
var productData_1 = require("./productData"); // Importera produktdata och hjälpmetoder
// Funktion för att returnera produktlistan som HTML
var ProductList = function () {
    return "\n    <h2>".concat((0, productData_1.getProductCount)(productData_1.productItem), " produkter tillg\u00E4ngliga</h2>\n    <div class=\"products\">\n      ").concat(productData_1.productItem
        .map(function (product) { return "\n        <div class=\"product\" key=\"".concat(product.id, "\">\n          <img src=\"").concat(product.imageUrl, "\" alt=\"").concat(product.name, "\" class=\"product-image\" />\n          <h3>").concat(product.name, "</h3>\n          <p>").concat(product.description, "</p>\n          <p>Pris: ").concat(product.price, " SEK</p>\n          <button class=\"add-to-cart\" data-id=\"").concat(product.id, "\">L\u00E4gg till i varukorgen</button>\n        </div>\n      "); })
        .join(''), "\n    </div>\n  ");
};
exports.ProductList = ProductList;
