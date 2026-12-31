const Product = require("../../models/product");

const searchProducts = async ({ brand, keyword, maxPrice, limit = 10 }) => {
  try {
    const query = {
      totalStock: { $gt: 0 },
    };

    // Brand filter
    if (brand) {
      query.brand = {
        $regex: brand,
        $options: "i",
      };
    }

    // Keyword filter
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { category: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];
    }

    // Effective price filter
    if (maxPrice !== undefined && maxPrice !== null) {
      query.$expr = {
        $lte: [
          {
            $cond: [
              {
                $and: [
                  { $gt: ["$salePrice", 0] },
                  { $lt: ["$salePrice", "$price"] },
                ],
              },
              "$salePrice",
              "$price",
            ],
          },
          maxPrice,
        ],
      };
    }

    const products = await Product.find(query)
      .select(
        "title image brand category price salePrice totalStock averageReview",
      )
      .limit(Math.min(Math.max(Number(limit) || 10, 1), 10))
      .lean();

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
