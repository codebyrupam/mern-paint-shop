const mongoose = require("mongoose");

// One variant = one color + size combination, with its own price and stock
const variantSchema = new mongoose.Schema({
  color: { type: String, required: true, trim: true },
  size: { type: String, required: true, trim: true }, // e.g. "250ml", "1L"
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, default: 0, min: 0 },
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    images: { type: [String], default: [] }, // multiple images for the slider
    image: { type: String, default: "" }, // legacy single image (old products)
    variants: {
      type: [variantSchema],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: "Add at least one variant (color + size)",
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);