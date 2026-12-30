const express = require("express");

const {
  addFeatureImage,
  getFeatureImage,
} = require("../../controllers/admin/feature-controller");

const router = express.Router();

// ADD FEATURE IMAGE
router.post("/add", addFeatureImage);

// GET ALL FEATURE IMAGES
router.get("/get", getFeatureImage);

module.exports = router;
