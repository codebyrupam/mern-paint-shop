const express = require("express");
const upload = require("../middleware/upload");
const cloudinary = require("../config/cloudinary");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Send one file to Cloudinary and return its https link
const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "debi-paints",
        resource_type: "image",
        // Shrink very large photos before storing them, to save space
        transformation: [{ width: 1200, crop: "limit", quality: "auto" }],
      },
      (error, result) => (error ? reject(error) : resolve(result.secure_url))
    );
    stream.end(buffer);
  });

// Upload up to 6 images; the field name must be "images"
router.post("/", protect, adminOnly, (req, res) => {
  upload.array("images", 6)(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Please select at least one image" });
    }

    try {
      const images = await Promise.all(
        req.files.map((file) => uploadToCloudinary(file.buffer))
      );
      res.json({ images });
    } catch (error) {
      console.error("Cloudinary error:", error.message);
      res.status(500).json({ message: "Image upload failed. Please try again." });
    }
  });
});

module.exports = router;