/* eslint-disable react-hooks/immutability */
import { useEffect, useRef, useState } from "react";
import api from "@/lib/axios";

const AiChat = () => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isCreatingChat, setIsCreatingChat] = useState(false);

  const initialized = useRef(false);

  // Auto Scroll Reference
  const messagesEndRef = useRef(null);

  // Auto Scroll Effect
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  // Initialize conversations
  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    const initializeChat = async () => {
      try {
        const response = await api.get("/shop/ai-conversation/list");

        const conversationList = response.data.conversations || [];

        setConversations(conversationList);

        if (conversationList.length > 0) {
          await selectConversation(conversationList[0]._id);
        } else {
          await createNewChat();
        }
      } catch (error) {
        console.error("Load Conversations Error:", error);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    initializeChat();
  }, []);

  // Create New Conversation
  const createNewChat = async () => {
    if (isCreatingChat) return;

    try {
      setIsCreatingChat(true);

      const response = await api.post("/shop/ai-conversation/create");
      const newConversation = response.data.conversation;

      setConversations((prev) => [newConversation, ...prev]);
      setActiveConversationId(newConversation._id);
      setMessages([]);
      setMessage("");
    } catch (error) {
      console.error("Create Conversation Error:", error);
    } finally {
      setIsCreatingChat(false);
    }
  };

  // Select Conversation
  const selectConversation = async (conversationId) => {
    try {
      setIsLoadingHistory(true);
      setActiveConversationId(conversationId);
      setMessages([]);

      const response = await api.get(
        `/shop/ai-conversation/${conversationId}/messages`,
      );

      const loadedMessages = (response.data.messages || []).map((item) => ({
        role: item.role,
        content: item.content,
        products: item.products || [],
      }));

      setMessages(loadedMessages);
    } catch (error) {
      console.error(
        "Load Conversation Messages Error:",
        error.response?.data || error.message,
      );
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Send Message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || isLoading || !activeConversationId) return;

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
      const response = await api.post(
        `/shop/ai-conversation/${activeConversationId}/message`,
        { message: userMessage },
      );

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

      setConversations((prev) =>
        prev.map((conversation) =>
          conversation._id === activeConversationId
            ? {
                ...conversation,
                title:
                  conversation.title === "New Conversation"
                    ? userMessage.slice(0, 60)
                    : conversation.title,
                lastMessageAt: new Date(),
              }
            : conversation,
        ),
      );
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
    <div className="mx-auto h-[calc(100vh-120px)] min-h-[600px] max-w-7xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
      <div className="flex h-full">
        {/* Sidebar */}
        <aside className="flex w-[68px] shrink-0 flex-col border-r border-gray-200 bg-gray-50/90 md:w-72">
          {/* Sidebar Header */}
          <div className="border-b border-gray-200 p-3 md:p-5">
            <div className="hidden items-center gap-3 md:flex">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-xl text-white shadow-lg shadow-indigo-200">
                ✦
              </div>

              <div>
                <h2 className="font-bold text-gray-900">AI Assistant</h2>
                <p className="text-xs text-gray-500">
                  Smart Shopping Experience
                </p>
              </div>
            </div>

            <button
              onClick={createNewChat}
              disabled={isCreatingChat || isLoading}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-3 font-medium text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 md:mt-5 md:justify-start"
            >
              <span className="text-xl">+</span>
              <span className="hidden text-sm md:inline">New Conversation</span>
            </button>
          </div>

          {/* Conversation History */}
          <div className="flex-1 overflow-y-auto p-2 md:p-3">
            <h3 className="hidden px-3 py-3 text-xs font-bold uppercase tracking-wider text-gray-400 md:block">
              Recent Conversations
            </h3>

            {isLoadingHistory && conversations.length === 0 ? (
              <p className="hidden p-3 text-sm text-gray-500 md:block">
                Loading chats...
              </p>
            ) : conversations.length === 0 ? (
              <p className="hidden p-3 text-sm text-gray-500 md:block">
                No conversations yet.
              </p>
            ) : (
              <div className="space-y-1.5">
                {conversations.map((conversation) => (
                  <button
                    key={conversation._id}
                    onClick={() => selectConversation(conversation._id)}
                    disabled={isLoading}
                    title={conversation.title}
                    className={`flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left text-sm transition-all duration-200 md:px-3 ${
                      activeConversationId === conversation._id
                        ? "bg-white font-semibold text-indigo-700 shadow-md ring-1 ring-indigo-100"
                        : "text-gray-600 hover:bg-white hover:shadow-sm"
                    }`}
                  >
                    <span className="text-lg">💬</span>

                    <span className="hidden truncate md:block">
                      {conversation.title}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar Footer */}
          <div className="border-t border-gray-200 p-3 md:p-4">
            <div className="hidden items-center gap-2 md:flex">
              <div className="h-2 w-2 rounded-full bg-green-500 shadow-sm shadow-green-300" />
              <p className="text-xs font-medium text-gray-500">
                AI Assistant Ready
              </p>
            </div>

            <div className="text-center text-xl md:hidden">🤖</div>
          </div>
        </aside>

        {/* Main Chat Area */}
        <main className="flex min-w-0 flex-1 flex-col bg-white">
          {/* Header */}
          <header className="flex items-center justify-between border-b border-gray-100 bg-white px-4 py-4 shadow-sm md:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-lg text-white shadow-md">
                ✦
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  AI Shopping Assistant
                </h2>

                <p className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                  Find your favorite products with AI
                </p>
              </div>
            </div>

            <div className="hidden rounded-full border border-green-100 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 sm:block">
              AI Online
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 space-y-6 overflow-y-auto bg-gradient-to-b from-gray-50/80 to-white p-4 md:p-6">
            {isLoadingHistory ? (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                  <p className="text-sm text-gray-500">
                    Loading conversation...
                  </p>
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-600 text-4xl text-white shadow-xl shadow-indigo-200">
                  ✦
                </div>

                <h3 className="text-2xl font-bold text-gray-900">
                  How can I help you?
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  Discover products, compare prices and find the perfect items
                  with your AI shopping assistant.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {[
                    "Show me Adidas products",
                    "Find products under 3000 BDT",
                    "Show me cheaper ones",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setMessage(suggestion)}
                      className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs text-gray-600 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((chat, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-2.5 ${
                    chat.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {chat.role === "assistant" && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md">
                      ✦
                    </div>
                  )}

                  <div
                    className={`max-w-[90%] rounded-2xl p-4 shadow-md md:max-w-[80%] ${
                      chat.role === "user"
                        ? "rounded-tr-sm bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-indigo-100"
                        : "rounded-tl-sm border border-gray-100 bg-white text-gray-800 shadow-gray-100"
                    }`}
                  >
                    <p className="whitespace-pre-line text-sm leading-7">
                      {chat.content}
                    </p>

                    {/* Product Cards */}
                    {chat.products?.length > 0 && (
                      <div className="mt-4 space-y-3">
                        {chat.products.map((product) => {
                          const effectivePrice =
                            product.salePrice > 0 &&
                            product.salePrice < product.price
                              ? product.salePrice
                              : product.price;

                          return (
                            <div
                              key={product.productId || product._id}
                              className="flex gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg"
                            >
                              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-white">
                                <img
                                  src={product.image}
                                  alt={product.title}
                                  className="h-full w-full object-cover transition duration-300 hover:scale-105"
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <h3 className="line-clamp-2 text-sm font-bold text-gray-900">
                                  {product.title}
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                  Brand: {product.brand}
                                </p>

                                <p className="mt-2 font-bold text-indigo-700">
                                  ৳{effectivePrice}
                                </p>

                                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                                  <span className="text-green-600">
                                    Stock: {product.totalStock}
                                  </span>

                                  <span className="text-amber-600">
                                    ★ {product.averageReview}/5
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {chat.role === "user" && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-200 text-sm font-bold text-gray-700 shadow-sm">
                      U
                    </div>
                  )}
                </div>
              ))
            )}

            {/* AI Loading */}
            {isLoading && (
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md">
                  ✦
                </div>

                <div className="rounded-2xl rounded-tl-sm border border-gray-100 bg-white px-4 py-3 text-sm text-gray-500 shadow-md">
                  <span className="animate-pulse">AI is thinking...</span>
                </div>
              </div>
            )}

            {/* Auto Scroll Target */}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-100 bg-white p-3 shadow-[0_-5px_20px_rgba(0,0,0,0.03)] md:p-5">
            <form
              onSubmit={handleSendMessage}
              className="mx-auto flex max-w-4xl items-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-2 shadow-inner transition focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100"
            >
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about a product..."
                disabled={isLoading || !activeConversationId}
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!message.trim() || isLoading || !activeConversationId}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              >
                <span>Send</span>
                <span>➤</span>
              </button>
            </form>

            <p className="mt-2 text-center text-[11px] text-gray-400">
              AI Shopping Assistant · Find products smarter
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AiChat;
