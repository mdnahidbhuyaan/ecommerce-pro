const mongoose = require("mongoose");

const AISearchHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    searchQuery: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    filters: {
      brand: {
        type: String,
        default: null,
      },

      keyword: {
        type: String,
        default: null,
      },

      maxPrice: {
        type: Number,
        default: null,
        min: 0,
      },
    },

    resultCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

AISearchHistorySchema.index({
  userId: 1,
  createdAt: -1,
});

module.exports =
  mongoose.models.AISearchHistory ||
  mongoose.model("AISearchHistory", AISearchHistorySchema);
