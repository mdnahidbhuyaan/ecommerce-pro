const Product = require("../../models/product");

// Step 1: Escape special Regex characters
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Step 2: Remove unnecessary search words
const stopWords = new Set([
  "product",
  "products",
  "show",
  "give",
  "me",
  "find",
  "search",
  "get",
  "please",
  "want",
  "need",
  "some",
  "the",
  "a",
  "an",
  "for",
  "brand",
  "of",
  "with",
  "and",
  "or",
  "in",
  "on",
]);

// Step 3: Normalize keyword into searchable terms
const normalizeKeywords = (keyword) => {
  if (!keyword || typeof keyword !== "string") {
    return [];
  }

  return [
    ...new Set(
      keyword
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .map((word) => word.replace(/^[^\w]+|[^\w]+$/g, ""))
        .filter((word) => word.length > 0 && !stopWords.has(word)),
    ),
  ];
};

// Step 4: Create accurate whole-word Regex
const createSearchRegex = (term) => {
  const safeTerm = escapeRegex(term);

  // men matches men, men's and mens
  // but does not match women
  if (term === "men") {
    return `(^|[^a-zA-Z0-9])men(?:'s|s)?([^a-zA-Z0-9]|$)`;
  }

  // women matches women, women's and womens
  if (term === "women") {
    return `(^|[^a-zA-Z0-9])women(?:'s|s)?([^a-zA-Z0-9]|$)`;
  }

  // Other keywords must match complete words
  return `(^|[^a-zA-Z0-9])${safeTerm}([^a-zA-Z0-9]|$)`;
};

// Step 5: Effective product price expression
const effectivePriceExpression = {
  $cond: [
    {
      $and: [{ $gt: ["$salePrice", 0] }, { $lt: ["$salePrice", "$price"] }],
    },
    "$salePrice",
    "$price",
  ],
};

// Step 6: Main product search function
const searchProducts = async ({
  brand,
  keyword,
  minPrice,
  maxPrice,
  minPriceExclusive = false,
  maxPriceExclusive = false,
  limit = 10,
} = {}) => {
  try {
    // Step 6.1: Validate input types
    if (
      (brand !== undefined && brand !== null && typeof brand !== "string") ||
      (keyword !== undefined &&
        keyword !== null &&
        typeof keyword !== "string") ||
      (minPrice !== undefined &&
        minPrice !== null &&
        (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== undefined &&
        maxPrice !== null &&
        (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
      typeof minPriceExclusive !== "boolean" ||
      typeof maxPriceExclusive !== "boolean"
    ) {
      throw new Error("Invalid product search filters.");
    }

    // Step 6.2: Validate price range
    if (
      minPrice !== undefined &&
      minPrice !== null &&
      maxPrice !== undefined &&
      maxPrice !== null &&
      (minPrice > maxPrice ||
        (minPrice === maxPrice && (minPriceExclusive || maxPriceExclusive)))
    ) {
      throw new Error("Invalid product price range.");
    }

    // Step 6.3: Sanitize search input
    const safeBrand = brand?.trim().slice(0, 80);
    const safeKeyword = keyword?.trim().slice(0, 100);

    // Step 6.4: Normalize keyword
    const keywordTerms = normalizeKeywords(safeKeyword);

    // Step 6.5: Build MongoDB query
    const query = {
      totalStock: { $gt: 0 },
    };

    // Brand filter
    if (safeBrand) {
      query.brand = {
        $regex: escapeRegex(safeBrand),
        $options: "i",
      };
    }

    // Keyword filter
    if (keywordTerms.length > 0) {
      query.$and = keywordTerms.map((term) => {
        const searchRegex = createSearchRegex(term);

        return {
          $or: [
            {
              title: {
                $regex: searchRegex,
                $options: "i",
              },
            },
            {
              category: {
                $regex: searchRegex,
                $options: "i",
              },
            },
            {
              description: {
                $regex: searchRegex,
                $options: "i",
              },
            },
          ],
        };
      });
    }

    // Step 6.6: Effective price filtering
    const priceConditions = [];

    if (minPrice !== undefined && minPrice !== null) {
      priceConditions.push({
        [minPriceExclusive ? "$gt" : "$gte"]: [
          effectivePriceExpression,
          minPrice,
        ],
      });
    }

    if (maxPrice !== undefined && maxPrice !== null) {
      priceConditions.push({
        [maxPriceExclusive ? "$lt" : "$lte"]: [
          effectivePriceExpression,
          maxPrice,
        ],
      });
    }

    if (priceConditions.length > 0) {
      query.$expr = {
        $and: priceConditions,
      };
    }

    // Step 6.7: Validate result limit
    const safeLimit = Number.isInteger(limit)
      ? Math.min(Math.max(limit, 1), 10)
      : 10;

    // Step 6.8: Log search information
    console.log("ARORA Search Brand:", safeBrand);
    console.log("ARORA Search Keywords:", keywordTerms);
    console.log("MongoDB Search Query:", JSON.stringify(query, null, 2));

    // Step 6.9: Retrieve actual products from MongoDB
    const products = await Product.find(query)
      .select(
        "title image description brand category price salePrice totalStock averageReview",
      )
      .limit(safeLimit)
      .lean();

    // Step 6.10: Log search results
    console.log("ARORA Products Found:", products.length);

    // Step 6.11: Return search results
    return {
      success: true,
      products,
    };
  } catch (error) {
    console.error("ARORA Product Search Error:", error);

    return {
      success: false,
      message: "Unable to search products.",
      products: [],
    };
  }
};

// Step 7: Export search function
module.exports = { searchProducts };
