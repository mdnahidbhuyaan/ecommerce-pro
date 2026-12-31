const aiAssistantService = require("../../services/ai/ai-assistant-service");

const searchProductsController = async (req, res) => {
  try {
    const { message } = req.body || {};

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid message.",
      });
    }

    // Get authenticated customer ID
    const userId = req.user.id;

    // AI Assistant Service
    const result = await aiAssistantService(message.trim(), userId);

    return res.status(200).json({
      success: true,
      reply: result.reply,
      products: result.products,
    });
  } catch (error) {
    console.error("AI Assistant Controller Error:", error);

    return res.status(500).json({
      success: false,
      message: "AI assistant is temporarily unavailable.",
    });
  }
};

module.exports = { searchProductsController };
