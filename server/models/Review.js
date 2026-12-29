const mongoose = require("mongoose");

const ProductReviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    userName: {
      type: String,
      required: true,
      trim: true,
    },

    reviewMessage: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    reviewValue: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
  },
  { timestamps: true },
);

// One review per user for each product
ProductReviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("ProductReview", ProductReviewSchema);
