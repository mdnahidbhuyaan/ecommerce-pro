const mongoose = require("mongoose");

const AIConversation = require("../../models/AIConversation");
const AIMessage = require("../../models/AIMessage");

const aiAssistantService = require("../../services/ai/ai-assistant-service");

// Create New Conversation
const createConversation = async (req, res) => {
  try {
    const userId = req.user.id;

    const conversation = await AIConversation.create({
      userId,
      title: "New Conversation",
    });

    return res.status(201).json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error("Create Conversation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create conversation.",
    });
  }
};

// Get All Conversations
const getAllConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const conversations = await AIConversation.find({
      userId,
      isActive: true,
    }).sort({ lastMessageAt: -1 });

    return res.status(200).json({
      success: true,
      conversations,
    });
  } catch (error) {
    console.error("Get Conversations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch conversations.",
    });
  }
};

// Get Conversation Messages
const getConversationMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await AIConversation.findOne({
      _id: conversationId,
      userId,
      isActive: true,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    const messages = await AIMessage.find({
      conversationId,
      userId,
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      conversation,
      messages,
    });
  } catch (error) {
    console.error("Get Conversation Messages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch conversation messages.",
    });
  }
};

// Send Message
const sendMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;
    const { message } = req.body || {};

    // Step 1: Validate customer message
    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid message.",
      });
    }

    // Step 2: Validate conversation ID
    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    // Step 3: Verify conversation ownership
    const conversation = await AIConversation.findOne({
      _id: conversationId,
      userId,
      isActive: true,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    // Step 4: Retrieve previous conversation messages
    const previousMessages = await AIMessage.find({
      conversationId,
      userId,
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    // Restore chronological order
    previousMessages.reverse();

    // Step 5: Prepare conversation context
    const conversationHistory = previousMessages.map((item) => ({
      role: item.role,
      content: item.content,
    }));

    // Step 6: Retrieve previous assistant products
    const previousAssistantMessage = [...previousMessages]
      .reverse()
      .find((item) => item.role === "assistant" && item.products?.length > 0);

    const previousProducts = previousAssistantMessage?.products || [];

    // Step 7: Calculate previous products' effective prices
    const previousPrices = previousProducts
      .map((product) => {
        const price = Number(product.price);
        const salePrice = Number(product.salePrice);

        if (!Number.isFinite(price) || price < 0) {
          return null;
        }

        return salePrice > 0 && salePrice < price ? salePrice : price;
      })
      .filter((price) => price !== null);

    const previousLowestPrice =
      previousPrices.length > 0 ? Math.min(...previousPrices) : null;

    const previousHighestPrice =
      previousPrices.length > 0 ? Math.max(...previousPrices) : null;

    // Step 8: Get AI response with conversation context
    const result = await aiAssistantService(
      message.trim(),
      userId,
      conversationHistory,
      {
        previousProducts,
        previousLowestPrice,
        previousHighestPrice,
      },
    );

    // Step 9: Save user and assistant messages
    const savedMessages = await AIMessage.insertMany([
      {
        conversationId,
        userId,
        role: "user",
        content: message.trim(),
      },
      {
        conversationId,
        userId,
        role: "assistant",
        content: result.reply,

        products: (result.products || []).map((product) => ({
          productId: product._id,
          title: product.title,
          image: product.image,
          brand: product.brand,
          price: product.price,
          salePrice: product.salePrice,
          totalStock: product.totalStock,
          averageReview: product.averageReview,
        })),
      },
    ]);

    // Step 10: Update conversation activity and title
    const updateData = {
      lastMessageAt: new Date(),
    };

    if (conversation.title === "New Conversation") {
      updateData.title = message.trim().slice(0, 60);
    }

    await AIConversation.findOneAndUpdate(
      {
        _id: conversationId,
        userId,
      },
      {
        $set: updateData,
      },
    );

    // Step 11: Send response
    return res.status(200).json({
      success: true,
      messages: savedMessages,
      reply: result.reply,
      products: result.products,
    });
  } catch (error) {
    console.error("Send Message Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process your message.",
    });
  }
};

module.exports = {
  createConversation,
  getAllConversations,
  getConversationMessages,
  sendMessage,
};
