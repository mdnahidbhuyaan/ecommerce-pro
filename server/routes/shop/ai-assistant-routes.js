const express = require("express");

const {
  searchProductsController,
} = require("../../controllers/shop/ai-assistant-controller");

const authMiddleware = require("../../middleware/auth-middleware");

const router = express.Router();

// Search products (Authenticated users only)
router.post("/search-products", authMiddleware, searchProductsController);

module.exports = router;
