const Order = require("../models/Order");
const Product = require("../models/Product");
const { sendOrderEmail, sendOrderStatusEmail } = require("../utils/orderEmail");

const STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

// Give stock back to the variants (used when an order fails or is cancelled)
const restoreStock = async (items) => {
  for (const item of items) {
    // Orders placed before variants existed have no color/size, so skip them
    if (!item.color || !item.size) continue;

    await Product.updateOne(
      {
        _id: item.product,
        variants: { $elemMatch: { color: item.color, size: item.size } },
      },
      { $inc: { "variants.$.stock": item.qty } }
    );
  }
};

// Place a new order
exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    const { fullName, phone, address, city } = shippingAddress || {};
    if (!fullName || !phone || !address || !city) {
      return res.status(400).json({ message: "Please fill in all address fields" });
    }

    const orderItems = [];
    let totalPrice = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: "A product in your cart no longer exists" });
      }

      const qty = Number(item.qty);
      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: "Invalid quantity" });
      }

      // Find the exact color + size. The price always comes from the database.
      const variant = product.variants.find(
        (v) => v.color === item.color && v.size === item.size
      );
      if (!variant) {
        return res.status(404).json({
          message: `${product.name} (${item.color}, ${item.size}) is no longer available`,
        });
      }
      if (variant.stock < qty) {
        return res.status(400).json({
          message: `Only ${variant.stock} left for ${product.name} (${variant.color}, ${variant.size})`,
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || product.image || "",
        color: variant.color,
        size: variant.size,
        price: variant.price,
        qty,
      });
      totalPrice += variant.price * qty;
    }

    // Reserve stock one variant at a time. The stock check and the decrement
    // happen in one database operation, so two buyers cannot take the last item.
    const reserved = [];
    for (const item of orderItems) {
      const result = await Product.updateOne(
        {
          _id: item.product,
          variants: {
            $elemMatch: { color: item.color, size: item.size, stock: { $gte: item.qty } },
          },
        },
        { $inc: { "variants.$.stock": -item.qty } }
      );

      if (result.modifiedCount === 0) {
        await restoreStock(reserved); // undo what was already reserved
        return res.status(400).json({
          message: `${item.name} (${item.color}, ${item.size}) just went out of stock`,
        });
      }
      reserved.push(item);
    }

    try {
      const order = await Order.create({
        user: req.user._id,
        items: orderItems,
        shippingAddress,
        totalPrice,
      });

      // Send the email in the background so the customer does not wait for it.
      // A failed email must never fail the order, so we only log the error.
      sendOrderEmail(order, req.user).catch((err) =>
        console.error("Order email error:", err.message)
      );

      res.status(201).json(order);
    } catch (err) {
      await restoreStock(reserved); // order was not saved, so give the stock back
      throw err;
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Logged-in user's own orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// All orders (admin)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Change order status (admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    // populate gives us the customer's name and email for the email
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status === "Cancelled") {
      return res.status(400).json({ message: "A cancelled order cannot be changed" });
    }

    // Same status again: do nothing, so no duplicate email is sent
    if (order.status === status) {
      return res.json(order);
    }

    if (status === "Cancelled") {
      await restoreStock(order.items);
    }

    order.status = status;
    await order.save();

    // Send in the background. A failed email must never fail the status change.
    sendOrderStatusEmail(order, order.user).catch((err) =>
      console.error("Status email error:", err.message)
    );

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};