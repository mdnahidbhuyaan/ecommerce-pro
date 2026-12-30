const Order = require("../../models/Order");

const VALID_ORDER_STATUS = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

// Get All Orders
const getAllOrdersOfAllUsers = async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (e) {
    console.log("Get All Orders Error:", e);

    return res.status(500).json({
      success: false,
      message: "Some error occurred!",
    });
  }
};

// Get Single Order Details
const getOrderDetailsForAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);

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
  } catch (e) {
    console.log("Get Order Details Error:", e);

    return res.status(500).json({
      success: false,
      message: "Some error occurred!",
    });
  }
};

// Update Order Status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    // Validate Order Status
    if (!VALID_ORDER_STATUS.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status!",
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      {
        $set: {
          orderStatus,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully!",
      data: order,
    });
  } catch (e) {
    console.log("Update Order Status Error:", e);

    return res.status(500).json({
      success: false,
      message: "Some error occurred!",
    });
  }
};

module.exports = {
  getAllOrdersOfAllUsers,
  getOrderDetailsForAdmin,
  updateOrderStatus,
};
