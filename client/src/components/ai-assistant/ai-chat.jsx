import { useState } from "react";
import api from "@/lib/axios";

const AiChat = () => {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! What are you looking for today?",
      products: [],
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);

  // Send customer message to backend
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || isLoading) return;

    const userMessage = message.trim();

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
        products: [],
      },
    ]);

    setMessage("");
    setIsLoading(true);

    try {
      const response = await api.post("/shop/ai-assistant/search-products", {
        message: userMessage,
      });

      if (!response.data.success) {
        throw new Error("Unable to get AI response.");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.reply,
          products: response.data.products || [],
        },
      ]);
    } catch (error) {
      console.error("AI Chat Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry! AI assistant is temporarily unavailable. Please try again.",
          products: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto rounded-xl border bg-white shadow-lg">
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="text-xl font-semibold">AI Shopping Assistant</h2>

        <p className="text-sm text-gray-500">
          Find your favorite products with AI
        </p>
      </div>

      {/* Chat Messages */}
      <div className="h-[400px] overflow-y-auto p-4 space-y-4">
        {messages.map((chat, index) => (
          <div
            key={index}
            className={`flex ${
              chat.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`rounded-lg p-3 max-w-[85%] ${
                chat.role === "user"
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-900"
              }`}
            >
              {/* Message */}
              <p className="whitespace-pre-line text-sm">{chat.content}</p>

              {/* Products */}
              {chat.products?.length > 0 && (
                <div className="mt-3 space-y-3">
                  {chat.products.map((product) => {
                    const effectivePrice =
                      product.salePrice > 0 && product.salePrice < product.price
                        ? product.salePrice
                        : product.price;

                    return (
                      <div
                        key={product._id}
                        className="flex gap-3 rounded-lg border bg-white p-2 text-gray-900"
                      >
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-20 h-20 rounded-md object-cover"
                        />

                        <div className="flex-1">
                          <h3 className="font-semibold text-sm">
                            {product.title}
                          </h3>

                          <p className="text-sm text-gray-600">
                            Brand: {product.brand}
                          </p>

                          <p className="font-semibold text-sm mt-1">
                            ৳{effectivePrice}
                          </p>

                          <p className="text-xs text-green-600">
                            Stock: {product.totalStock}
                          </p>

                          <p className="text-xs text-gray-500">
                            Rating: {product.averageReview}/5
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Loading */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg p-3 text-sm text-gray-500">
              AI is thinking...
            </div>
          </div>
        )}
      </div>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="flex gap-2 p-4 border-t">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about a product..."
          disabled={isLoading}
          className="flex-1 border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
        />

        <button
          type="submit"
          disabled={!message.trim() || isLoading}
          className="bg-black text-white px-5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default AiChat;
