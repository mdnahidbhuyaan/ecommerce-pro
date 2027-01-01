const mongoose = require("mongoose");

const AIMessageSchema = new mongoose.Schema(
  {
    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        title: String,
        image: String,
        brand: String,
        price: Number,
        salePrice: Number,
        totalStock: Number,
        averageReview: Number,
      },
    ],
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AIConversation",
      required: true,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
  },
  {
    timestamps: true,
  },
);

// Retrieve messages in conversation order
AIMessageSchema.index({
  conversationId: 1,
  createdAt: 1,
});

module.exports =
  mongoose.models.AIMessage || mongoose.model("AIMessage", AIMessageSchema);
