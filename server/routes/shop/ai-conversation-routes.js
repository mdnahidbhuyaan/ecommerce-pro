const express = require("express");

const {
  createConversation,
  getAllConversations,
  getConversationMessages,
  sendMessage,
} = require("../../controllers/shop/ai-conversation-controller");

const authMiddleware = require("../../middleware/auth-middleware");

const router = express.Router();

// Create New Conversation
router.post("/create", authMiddleware, createConversation);

// Get All Conversations
router.get("/list", authMiddleware, getAllConversations);

// Send Message
router.post("/:conversationId/message", authMiddleware, sendMessage);

// Get Conversation Messages
router.get(
  "/:conversationId/messages",
  authMiddleware,
  getConversationMessages,
);

module.exports = router;
