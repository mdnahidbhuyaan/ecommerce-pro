const Product = require("../../models/product");

// Escape special Regex characters
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Effective product price expression
const effectivePriceExpression = {
  $cond: [
    {
      $and: [{ $gt: ["$salePrice", 0] }, { $lt: ["$salePrice", "$price"] }],
    },
    "$salePrice",
    "$price",
  ],
};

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
    // Step 1: Validate input types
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

    // Step 2: Sanitize search input
    const safeBrand = brand?.trim().slice(0, 80);
    const safeKeyword = keyword?.trim().slice(0, 100);

    // Step 3: Build MongoDB query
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
    if (safeKeyword) {
      const escapedKeyword = escapeRegex(safeKeyword);

      query.$or = [
        {
          title: {
            $regex: escapedKeyword,
            $options: "i",
          },
        },
        {
          category: {
            $regex: escapedKeyword,
            $options: "i",
          },
        },
        {
          description: {
            $regex: escapedKeyword,
            $options: "i",
          },
        },
      ];
    }

    // Step 4: Effective price filtering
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

    // Step 5: Validate result limit
    const safeLimit = Number.isInteger(limit)
      ? Math.min(Math.max(limit, 1), 10)
      : 10;

    // Step 6: Retrieve actual products from MongoDB
    const products = await Product.find(query)
      .select(
        "title image description brand category price salePrice totalStock averageReview",
      )
      .limit(safeLimit)
      .lean();

    // Step 7: Return search results
    return {
      success: true,
      products,
    };
  } catch (error) {
    console.error("Product Search Error:", error);

    return {
      success: false,
      message: "Unable to search products.",
      products: [],
    };
  }
};

module.exports = { searchProducts };
