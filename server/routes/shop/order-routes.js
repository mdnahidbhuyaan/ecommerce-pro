const express = require("express");

const {
  createOrder,
  getAllOrdersByUser,
  getOrderDetails,
  
} = require("../../controllers/shop/order-controller");

const authMiddleware = require("../../middleware/auth-middleware");

const router = express.Router();

// Protect all customer order routes
router.use(authMiddleware);

// Customer Order Routes

router.post("/create", createOrder);
router.get("/list", getAllOrdersByUser);
router.get("/details/:id", getOrderDetails);

module.exports = router;
