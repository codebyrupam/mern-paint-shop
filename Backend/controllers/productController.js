const Product = require("../models/Product");

// Returns an error message if the variants are invalid, otherwise null
const checkVariants = (variants) => {
  if (!Array.isArray(variants) || variants.length === 0) {
    return "Add at least one variant (color + size)";
  }

  const seen = new Set();
  for (const v of variants) {
    const color = String(v.color || "").trim();
    const size = String(v.size || "").trim();

    if (!color || !size) return "Every variant needs a color and a size";

    // The same color + size must not appear twice
    const key = `${color.toLowerCase()}|${size.toLowerCase()}`;
    if (seen.has(key)) return `Duplicate variant: ${color} / ${size}`;
    seen.add(key);
  }
  return null;
};

// Get all products, or only those whose name matches ?search=...
exports.getProducts = async (req, res) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";

    const filter = {};
    if (search) {
      // Escape special characters so the text is searched literally
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.name = { $regex: escaped, $options: "i" }; // "i" = ignore case
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get one product
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a product (admin only)
exports.createProduct = async (req, res) => {
  try {
    const { name, description, category, images, variants } = req.body;

    const variantError = checkVariants(variants);
    if (variantError) return res.status(400).json({ message: variantError });

    const product = await Product.create({
      name,
      description,
      category,
      images,
      variants,
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update a product (admin only)
exports.updateProduct = async (req, res) => {
  try {
    const { name, description, category, images, variants } = req.body;

    const variantError = checkVariants(variants);
    if (variantError) return res.status(400).json({ message: variantError });

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, description, category, images, variants },
      { returnDocument: "after", runValidators: true }
    );
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a product (admin only)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};