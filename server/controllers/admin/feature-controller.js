const Feature = require("../../models/feature");

// ========================================
// 1. ADD FEATURE IMAGE
// ========================================

const addFeatureImage = async (req, res) => {
  try {
    const { image } = req.body;

    // Validate image
    if (!image || typeof image !== "string" || !image.trim()) {
      return res.status(400).json({
        success: false,
        message: "Feature image is required!",
      });
    }

    // Create new feature image
    const featuresImages = new Feature({
      image: image.trim(),
    });

    // Save to database
    await featuresImages.save();

    return res.status(201).json({
      success: true,
      message: "Feature image added successfully!",
      data: featuresImages,
    });
  } catch (error) {
    console.error("Add Feature Image Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add feature image!",
    });
  }
};

// ========================================
// 2. GET ALL FEATURE IMAGES
// ========================================

const getFeatureImage = async (req, res) => {
  try {
    // Retrieve all feature images from database
    const images = await Feature.find({}).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      message: "Feature images fetched successfully!",
      data: images,
    });
  } catch (error) {
    console.error("Get Feature Image Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch feature images!",
    });
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  addFeatureImage,
  getFeatureImage,
};
