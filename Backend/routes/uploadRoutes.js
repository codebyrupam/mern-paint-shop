const express = require("express");
const upload = require("../middleware/upload");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Upload up to 6 images at once; the field name must be "images"
router.post("/", protect, adminOnly, (req, res) => {
  upload.array("images", 6)(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Please select at least one image" });
    }

    const baseUrl = `${req.protocol}://${req.get("host")}`;
    res.json({
      images: req.files.map((file) => `${baseUrl}/uploads/${file.filename}`),
    });
  });
});

module.exports = router;