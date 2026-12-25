const mongoose = require("mongoose");

const Order = require("../../models/Order");
const Cart = require("../../models/Cart");
const Address = require("../../models/Address");
const Product = require("../../models/Product");

// ========================================
// 1. CREATE ORDER (COD)
// ========================================

const createOrder = async (req, res) => {
  let session;

  try {
    session = await mongoose.startSession();

    const userId = req.user.id;
    const { addressId } = req.body;

    if (!addressId || !mongoose.isValidObjectId(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Valid delivery address is required!",
      });
    }

    let createdOrder;

    await session.withTransaction(async () => {
      // Get user's cart
      const cart = await Cart.findOne({ userId })
        .populate("items.productId")
        .session(session);

      if (!cart || !cart.items || cart.items.length === 0) {
        throw new Error("Your cart is empty!");
      }

      // Verify delivery address belongs to user
      const address = await Address.findOne({
        _id: addressId,
        userId,
      }).session(session);

      if (!address) {
        throw new Error("Delivery address not found!");
      }

      let totalAmount = 0;
      const orderItems = [];

      // Validate products and stock
      for (const item of cart.items) {
        const product = item.productId;
        const quantity = item.quantity;

        if (!product) {
          throw new Error("Product not found!");
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
          throw new Error("Invalid product quantity!");
        }

        const price =
          product.salePrice > 0 && product.salePrice < product.price
            ? product.salePrice
            : product.price;

        if (!Number.isFinite(price) || price < 0) {
          throw new Error("Invalid product price!");
        }

        // Safely decrease product stock
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: product._id,
            totalStock: { $gte: quantity },
          },
          {
            $inc: {
              totalStock: -quantity,
            },
          },
          {
            returnDocument: "after",
            session,
          },
        );

        if (!updatedProduct) {
          throw new Error(`${product.title} has insufficient stock!`);
        }

        totalAmount += price * quantity;

        // Save product snapshot
        orderItems.push({
          productId: product._id,
          title: product.title,
          image: product.image,
          price,
          quantity,
        });
      }

      // Create COD order
      const order = new Order({
        userId,
        cartItems: orderItems,

        addressInfo: {
          addressId: address._id,
          address: address.address,
          city: address.city,
          pincode: address.pincode,
          phone: address.phone,
          notes: address.notes,
        },

        orderStatus: "pending",
        paymentMethod: "cod",
        paymentStatus: "pending",
        totalAmount,
      });

      await order.save({ session });

      // Clear cart
      cart.items = [];
      await cart.save({ session });

      createdOrder = order;
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      data: createdOrder,
    });
  } catch (error) {
    console.error("Create Order Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create order!",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// ========================================
// 2. GET ALL ORDERS BY USER
// ========================================

const getAllOrdersByUser = async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error("Get User Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders!",
    });
  }
};

// ========================================
// 3. GET SINGLE ORDER DETAILS
// ========================================

const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID!",
      });
    }

    // User can only access own order
    const order = await Order.findOne({
      _id: id,
      userId: req.user.id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found!",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get Order Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order details!",
    });
  }
};

// ========================================
// 4. GET ALL ORDERS (ADMIN)
// ========================================

const getAllOrdersForAdmin = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("userId", "userName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error("Get Admin Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch all orders!",
    });
  }
};

// ========================================
// 5. UPDATE ORDER STATUS (ADMIN)
// ========================================

const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { orderStatus } = req.body;

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID!",
      });
    }

    const allowedStatuses = [
      "pending",
      "confirmed",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status!",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found!",
      });
    }

    if (
      order.orderStatus === "cancelled" ||
      order.orderStatus === "delivered"
    ) {
      return res.status(400).json({
        success: false,
        message: "This order can no longer be updated!",
      });
    }

    // Update order status
    order.orderStatus = orderStatus;

    // COD payment stays pending until cash collection
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully!",
      data: order,
    });
  } catch (error) {
    console.error("Update Order Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status!",
    });
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  createOrder,
  getAllOrdersByUser,
  getOrderDetails,
  getAllOrdersForAdmin,
  updateOrderStatus,
};
