const multer = require("multer");

// The file stays in memory and goes straight to Cloudinary.
// We do not save it on the server disk, because Render's disk is temporary.
module.exports = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
  limits: { fileSize: 2 * 1024 * 1024, files: 6 }, // 2MB each, 6 files at most
});