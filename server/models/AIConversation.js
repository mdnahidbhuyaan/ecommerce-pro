const mongoose = require("mongoose");

const AIConversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      trim: true,
      default: "New Conversation",
      maxlength: 100,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// Find user's conversations by latest activity
AIConversationSchema.index({
  userId: 1,
  lastMessageAt: -1,
});

module.exports =
  mongoose.models.AIConversation ||
  mongoose.model("AIConversation", AIConversationSchema);
