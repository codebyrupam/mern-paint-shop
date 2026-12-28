const dotenv = require("dotenv");
dotenv.config(); // sobar age, jate onno file require howar somoy .env ready thake

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]); // wifi er jonno DNS server set kora hoyeche

const path = require("path");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.send("ShopEasy API....");
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/upload", require("./routes/uploadRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));

// route na pele
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// kono error hole
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong" });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server is running on port ${PORT} 😊`));
});