const Cart = require("../../models/Cart");
const Product = require("../../models/Product");
const mongoose = require("mongoose");

// ADD TO CART
const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const userId = req.user.id;

    // 1. Validate Product ID and Quantity
    if (
      !mongoose.Types.ObjectId.isValid(productId) ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid data provided!",
      });
    }

    // 2. Find Product
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // 3. Check Available Stock
    if (product.totalStock <= 0) {
      return res.status(400).json({
        success: false,
        message: "Product is out of stock!",
      });
    }

    // 4. Find User Cart
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    // 5. Find Existing Product in Cart
    const findCurrentProductIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId,
    );

    const currentQuantity =
      findCurrentProductIndex === -1
        ? 0
        : cart.items[findCurrentProductIndex].quantity;

    const newTotalQuantity = currentQuantity + quantity;

    // 6. Validate Cart Quantity with Available Stock
    if (newTotalQuantity > product.totalStock) {
      return res.status(400).json({
        success: false,
        message: `You can only add ${product.totalStock} items`,
      });
    }

    // 7. Add or Update Cart Item
    if (findCurrentProductIndex === -1) {
      cart.items.push({ productId, quantity });
    } else {
      cart.items[findCurrentProductIndex].quantity = newTotalQuantity;
    }

    // 8. Save Cart
    await cart.save();

    return res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Error adding product to cart!",
    });
  }
};

// FETCH CART ITEMS
const fetchCartItems = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User id is mandatory!",
      });
    }

    const cart = await Cart.findOne({ userId }).populate({
      path: "items.productId",
      select: "image title price salePrice",
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found!",
      });
    }

    const validItems = cart.items.filter(
      (productItem) => productItem.productId,
    );

    if (validItems.length < cart.items.length) {
      cart.items = validItems;
      await cart.save();
    }

    const populateCartItems = validItems.map((item) => ({
      productId: item.productId._id,
      image: item.productId.image,
      title: item.productId.title,
      price: item.productId.price,
      salePrice: item.productId.salePrice,
      quantity: item.quantity,
    }));

    return res.status(200).json({
      success: true,
      data: {
        ...cart._doc,
        items: populateCartItems,
      },
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Error fetching cart items!",
    });
  }
};

// UPDATE CART ITEM QUANTITY
const updateCartItemQty = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    // 1. Validate Product ID and Quantity
    if (
      !mongoose.Types.ObjectId.isValid(productId) ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or quantity!",
      });
    }

    // 2. Get Authenticated User ID
    const userId = req.user.id;

    // 3. Find User Cart
    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found!",
      });
    }

    // 4. Find Product in Cart
    const findCurrentProductIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId,
    );

    if (findCurrentProductIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Cart item not present!",
      });
    }

    // 5. Find Product Details
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found!",
      });
    }

    // 6. Validate Available Stock
    if (quantity > product.totalStock) {
      return res.status(400).json({
        success: false,
        message: `You can only add ${product.totalStock} items`,
      });
    }

    // 7. Update Quantity
    cart.items[findCurrentProductIndex].quantity = quantity;

    await cart.save();

    // 8. Populate Product Information
    await cart.populate({
      path: "items.productId",
      select: "image title price salePrice",
    });

    // 9. Prepare Response
    const populateCartItems = cart.items
      .filter((item) => item.productId)
      .map((item) => ({
        productId: item.productId._id,
        image: item.productId.image,
        title: item.productId.title,
        price: item.productId.price,
        salePrice: item.productId.salePrice,
        quantity: item.quantity,
      }));

    return res.status(200).json({
      success: true,
      data: {
        ...cart._doc,
        items: populateCartItems,
      },
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Error updating cart quantity!",
    });
  }
};

// DELETE CART ITEM
const deleteCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user.id;

    // 1. Validate Product ID
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID!",
      });
    }

    // 2. Find Cart
    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found!",
      });
    }

    // 3. Remove Product
    const originalLength = cart.items.length;

    cart.items = cart.items.filter(
      (item) => item.productId && item.productId.toString() !== productId,
    );

    if (cart.items.length === originalLength) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found!",
      });
    }

    // 4. Save Changes
    await cart.save();

    // 5. Populate Product Information
    await cart.populate({
      path: "items.productId",
      select: "image title price salePrice",
    });

    // 6. Prepare Response
    const populateCartItems = cart.items.map((item) => ({
      productId: item.productId ? item.productId._id : null,
      image: item.productId ? item.productId.image : null,
      title: item.productId ? item.productId.title : "Product not found",
      price: item.productId ? item.productId.price : null,
      salePrice: item.productId ? item.productId.salePrice : null,
      quantity: item.quantity,
    }));

    return res.status(200).json({
      success: true,
      data: {
        ...cart._doc,
        items: populateCartItems,
      },
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Error deleting cart item!",
    });
  }
};

module.exports = {
  addToCart,
  updateCartItemQty,
  deleteCartItem,
  fetchCartItems,
};
