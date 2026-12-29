const express = require("express");

const {
  addProductReview,
  getProductReviews,
} = require("../../controllers/shop/product-review-controller");

const authMiddleware = require("../../middleware/auth-middleware");
// আপনার authMiddleware যে ফাইলে আছে, সেই অনুযায়ী import path ঠিক করবেন।

const router = express.Router();
router.post("/add", authMiddleware, addProductReview);

router.get("/:productId", getProductReviews);

module.exports = router;
