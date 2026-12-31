const ollamaProvider = require("./providers/ollama-provider");

const { searchProducts } = require("./product-search-service");

const AISearchHistory = require("../../models/AISearchHistory");

const aiAssistantService = async (userMessage, userId) => {
  // Step 1: Understand customer requirements
  const intentResponse = await ollamaProvider({
    messages: [
      {
        role: "system",
        content: `
          You are an e-commerce product search assistant.

          Extract product search requirements from the customer message.

          Return JSON with exactly these fields:
          {
            "brand": string or null,
            "keyword": string or null,
            "maxPrice": number or null
          }

          Rules:
          - Extract brand if mentioned.
          - Extract product keywords.
          - Extract maximum budget if mentioned.
          - Never invent search requirements.
          - Use null when information is not provided.
          - Return JSON only.
        `,
      },
      {
        role: "user",
        content: userMessage,
      },
    ],
    format: "json",
  });

  // Step 2: Parse AI response
  let args;

  try {
    args = JSON.parse(intentResponse);
  } catch (error) {
    throw new Error("Invalid AI search response.");
  }

  // Step 3: Validate AI-generated parameters
  if (
    !args ||
    typeof args !== "object" ||
    Array.isArray(args) ||
    (args.brand !== null && typeof args.brand !== "string") ||
    (args.keyword !== null && typeof args.keyword !== "string") ||
    (args.maxPrice !== null &&
      (!Number.isFinite(args.maxPrice) || args.maxPrice < 0))
  ) {
    throw new Error("Invalid product search parameters.");
  }

  // Step 4: Search actual products in MongoDB
  const searchResult = await searchProducts({
    brand: args.brand || undefined,
    keyword: args.keyword || undefined,
    maxPrice: args.maxPrice ?? undefined,
  });

  if (!searchResult.success) {
    throw new Error("Product search failed.");
  }

  // Step 5: Save customer search history
  await AISearchHistory.create({
    userId,
    searchQuery: userMessage,
    filters: {
      brand: args.brand || null,
      keyword: args.keyword || null,
      maxPrice: args.maxPrice ?? null,
    },
    resultCount: searchResult.products.length,
  });

  // Step 6: Generate customer-friendly response
  const finalReply = await ollamaProvider({
    messages: [
      {
        role: "system",
        content: `
          You are a friendly AI shopping assistant.

          Recommend products using only the actual product
          information provided by the database.

          Never invent product names, prices, stock or ratings.
          If no products are found, politely say no matching
          products are currently available.

          Keep your response short and helpful.
        `,
      },
      {
        role: "user",
        content: `
          Customer message:
          ${userMessage}

          Actual products from database:
          ${JSON.stringify(searchResult.products)}
        `,
      },
    ],
  });

  return {
    reply: finalReply,
    products: searchResult.products,
  };
};

module.exports = aiAssistantService;
