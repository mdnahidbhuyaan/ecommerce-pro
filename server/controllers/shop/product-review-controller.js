const mongoose = require("mongoose");

const Order = require("../../models/Order");
const Product = require("../../models/product");
const ProductReview = require("../../models/Review");

const addProductReview = async (req, res) => {
  try {
    const { productId, reviewMessage } = req.body;
    const reviewValue = Number(req.body.reviewValue);

    // Authenticated user
    const userId = req.user.id;
    const userName = req.user.userName;

    // Validate Product ID
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // Validate Review
    if (
      typeof reviewMessage !== "string" ||
      !reviewMessage.trim() ||
      reviewMessage.trim().length > 1000 ||
      !Number.isInteger(reviewValue) ||
      reviewValue < 1 ||
      reviewValue > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid review message and rating (1-5) are required.",
      });
    }

    // Check Product
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Verify Delivered Purchase
    const order = await Order.findOne({
      userId,
      orderStatus: "delivered",
      "cartItems.productId": productId,
    });

    if (!order) {
      return res.status(403).json({
        success: false,
        message: "You need to purchase and receive this product to review it.",
      });
    }

    // Prevent Duplicate Review
    const existingReview = await ProductReview.findOne({
      productId,
      userId,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You already reviewed this product!",
      });
    }

    // Create Review
    const newReview = await ProductReview.create({
      productId,
      userId,
      userName,
      reviewMessage: reviewMessage.trim(),
      reviewValue,
    });

    // Calculate Average Rating
    const result = await ProductReview.aggregate([
      {
        $match: {
          productId: new mongoose.Types.ObjectId(productId),
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$reviewValue" },
        },
      },
    ]);

    const averageReview = Number((result[0]?.averageRating || 0).toFixed(1));

    // Update Product
    await Product.findByIdAndUpdate(productId, {
      averageReview,
    });

    return res.status(201).json({
      success: true,
      message: "Review added successfully",
      data: newReview,
    });
  } catch (error) {
    console.log("ADD REVIEW ERROR:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "You already reviewed this product!",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while adding review",
    });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const reviews = await ProductReview.find({
      productId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    console.log("GET REVIEW ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching reviews",
    });
  }
};

module.exports = {
  addProductReview,
  getProductReviews,
};
