const express = require("express");

const {
  getFilteredProducts,
  getProductDetails,
} = require("../../controllers/shop/products-controller");

const { searchProducts } = require("../../controllers/shop/search-controller");

const router = express.Router();

// Search Products
router.get("/search/:keyword", searchProducts);

// Get Products
router.get("/get", getFilteredProducts);

// Get Product Details
router.get("/get/:id", getProductDetails);

module.exports = router;
