const ollamaProvider = require("./providers/ollama-provider");
const { searchProducts } = require("./product-search-service");
const AISearchHistory = require("../../models/AISearchHistory");

const aiAssistantService = async (
  userMessage,
  userId,
  conversationHistory = [],
  previousContext = {},
) => {
  // Step 1: Validate customer message
  if (
    typeof userMessage !== "string" ||
    !userMessage.trim() ||
    userMessage.trim().length > 1000
  ) {
    throw new Error("Invalid customer message.");
  }

  // Step 2: Get previous search context
  const {
    previousProducts = [],
    previousLowestPrice = null,
    previousHighestPrice = null,
  } = previousContext;

  const normalizedMessage = userMessage.toLowerCase().trim();

  // Step 3: Detect follow-up search intent
  const isCheaperSearch =
    /\b(cheaper|cheapest|less expensive|lower price|lower priced)\b/.test(
      normalizedMessage,
    );

  const isExpensiveSearch =
    /\b(more expensive|higher price|higher priced|costlier)\b/.test(
      normalizedMessage,
    );

  const isFollowUpSearch = isCheaperSearch || isExpensiveSearch;

  // Step 4: Understand customer requirements using Ollama
  const intentResponse = await ollamaProvider({
    messages: [
      {
        role: "system",
        content: `
          You are an e-commerce product search assistant.

          Extract product search requirements from the customer's
          current message and previous conversation.

          Return valid JSON with exactly these fields:
          {
            "brand": null,
            "keyword": null,
            "maxPrice": null
          }

          Rules:
          - Extract a brand if explicitly mentioned.
          - Extract product keywords if mentioned.
          - Extract maximum budget if mentioned.
          - Understand follow-up messages using conversation history.
          - Do not invent product requirements.
          - Use null when information is unavailable.
          - Return JSON only.
        `,
      },
      ...conversationHistory,
      {
        role: "user",
        content: userMessage.trim(),
      },
    ],
    format: "json",
  });

  // Step 5: Parse AI response
  let args;

  try {
    args = JSON.parse(intentResponse);

    console.log("Ollama Intent Response:", intentResponse);
    console.log("Parsed AI Arguments:", args);
  } catch (error) {
    throw new Error("Invalid AI search response.");
  }

  if (!args || typeof args !== "object" || Array.isArray(args)) {
    throw new Error("Invalid product search parameters.");
  }

  // Step 6: Validate AI-generated parameters
  const rawBrand = args.brand ?? null;
  const rawKeyword = args.keyword ?? null;
  const rawMaxPrice = args.maxPrice ?? null;

  if (
    (rawBrand !== null && typeof rawBrand !== "string") ||
    (rawKeyword !== null && typeof rawKeyword !== "string")
  ) {
    throw new Error("Invalid product search parameters.");
  }

  const maxPrice =
    rawMaxPrice === null || rawMaxPrice === "" ? null : Number(rawMaxPrice);

  if (maxPrice !== null && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
    throw new Error("Invalid product search parameters.");
  }

  let brand = rawBrand?.trim().slice(0, 80) || null;
  let keyword = rawKeyword?.trim().slice(0, 100) || null;

  // Step 7: Restore previous brand from actual products
  const previousBrands = [
    ...new Set(
      previousProducts
        .map((product) => product.brand?.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];

  const previousBrand = previousBrands.length === 1 ? previousBrands[0] : null;

  // Detect whether customer explicitly mentioned a brand now
  const brandPatterns = [
    /\bnike\b/i,
    /\badidas\b/i,
    /\bpuma\b/i,
    /\bzara\b/i,
    /\blevi(?:'s)?\b/i,
    /\bh\s*&\s*m\b/i,
  ];

  const hasExplicitBrand = brandPatterns.some((pattern) =>
    pattern.test(normalizedMessage),
  );

  // Follow-up searches must preserve the previous brand
  if (isFollowUpSearch && !hasExplicitBrand && previousBrand) {
    brand = previousBrand;
  }

  // Do not use follow-up words as product keywords
  if (isFollowUpSearch && !hasExplicitBrand) {
    keyword = null;
  }

  // Step 8: Build price filters
  let minPrice;
  let maxSearchPrice;

  let minPriceExclusive = false;
  let maxPriceExclusive = false;

  if (isCheaperSearch) {
    if (previousHighestPrice === null) {
      return {
        reply:
          "Please search for some products first so I can find cheaper options.",
        products: [],
      };
    }

    // Cheaper than the highest previous product price
    maxSearchPrice = previousHighestPrice;
    maxPriceExclusive = true;
  } else if (isExpensiveSearch) {
    if (previousLowestPrice === null) {
      return {
        reply:
          "Please search for some products first so I can find more expensive options.",
        products: [],
      };
    }

    // More expensive than the lowest previous product price
    minPrice = previousLowestPrice;
    minPriceExclusive = true;
  } else {
    maxSearchPrice = maxPrice ?? undefined;
  }

  // Step 9: Validate search requirements
  if (
    !brand &&
    !keyword &&
    minPrice === undefined &&
    maxSearchPrice === undefined
  ) {
    return {
      reply:
        "What type of product are you looking for? You can tell me a product name, brand, or your budget.",
      products: [],
    };
  }

  // Step 10: Search actual products in MongoDB
  console.log("Final Search Filters:", {
    brand,
    keyword,
    minPrice,
    maxPrice: maxSearchPrice,
    minPriceExclusive,
    maxPriceExclusive,
  });

  const searchResult = await searchProducts({
    brand: brand || undefined,
    keyword: keyword || undefined,
    minPrice,
    maxPrice: maxSearchPrice,
    minPriceExclusive,
    maxPriceExclusive,
    limit: 10,
  });

  if (!searchResult.success) {
    throw new Error("Product search failed.");
  }

  const products = searchResult.products || [];

  // Step 11: Save customer search history
  await AISearchHistory.create({
    userId,
    searchQuery: userMessage.trim(),
    filters: {
      brand,
      keyword,
      minPrice: minPrice ?? null,
      maxPrice: maxSearchPrice ?? null,
      minPriceExclusive,
      maxPriceExclusive,
    },
    resultCount: products.length,
  });

  // Step 12: Generate response from actual database results
  let reply;

  if (products.length === 0) {
    reply =
      "Sorry! I couldn't find any matching products in our store right now. Try another product name, brand, or budget.";
  } else if (isCheaperSearch) {
    reply = `Great! I found ${products.length} cheaper product${
      products.length > 1 ? "s" : ""
    } for you.`;
  } else if (isExpensiveSearch) {
    reply = `Great! I found ${products.length} more expensive product${
      products.length > 1 ? "s" : ""
    } for you.`;
  } else {
    reply = `Great! I found ${products.length} matching product${
      products.length > 1 ? "s" : ""
    } in our store. Here are the available options.`;
  }

  // Step 13: Return actual products
  return {
    reply,
    products,
  };
};

module.exports = aiAssistantService;
