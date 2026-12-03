
const express = require("express");
const mongoose = require("mongoose");

const Order = require("../models/Order");
const Product = require("../models/Product");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const router = express.Router();

// CREATE ORDER
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { items, address, paymentMethod } = req.body;

    // Validate cart
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        error: "Your cart is empty"
      });
    }

    // Validate payment method
    if (!["cod", "upi", "card"].includes(paymentMethod)) {
      return res.status(400).json({
        error: "Invalid payment method"
      });
    }

    // Validate delivery address
    const fields = [
      "name", "phone", "street",
      "city", "state", "pincode"
    ];

    if (!address || fields.some(field =>
      typeof address[field] !== "string" ||
      !address[field].trim()
    )) {
      return res.status(400).json({
        error: "Complete delivery address is required"
      });
    }

    const cleanAddress = Object.fromEntries(
      fields.map(field => [
        field,
        address[field].trim()
      ])
    );

    if (!/^[6-9][0-9]{9}$/.test(cleanAddress.phone)) {
      return res.status(400).json({
        error: "Invalid mobile number"
      });
    }

    if (!/^[1-9][0-9]{5}$/.test(cleanAddress.pincode)) {
      return res.status(400).json({
        error: "Invalid PIN code"
      });
    }

    // Combine duplicate products
    const quantities = new Map();

    for (const item of items) {
      if (
        !item ||
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          error: "Invalid product or quantity"
        });
      }

      const id = String(item.productId);

      const quantity =
        (quantities.get(id) || 0) + item.quantity;

      if (!Number.isSafeInteger(quantity)) {
        return res.status(400).json({
          error: "Invalid quantity"
        });
      }

      quantities.set(id, quantity);
    }

    const orderItems = [];
    let totalPaise = 0;

    // Verify prices and stock from MongoDB
    for (const [productId, quantity] of quantities) {
      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({
          error: "Product not found"
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${product.name}`
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image
      });

      totalPaise +=
        Math.round(product.price * 100) * quantity;
    }

    // Save demonstration order
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      address: cleanAddress,
      totalAmount: totalPaise / 100,
      paymentMethod,

      paymentStatus:
        paymentMethod === "cod"
          ? "Pending"
          : "Demo Paid",

      orderStatus: "Placed",
      isDemo: true
    });

    res.status(201).json({
      message: "Demo order placed successfully",
      order
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to place order"
    });
  }
});

// GET LOGGED-IN USER'S ORDERS
router.get("/", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.json(orders);

  } catch (error) {
    res.status(500).json({
      error: "Unable to fetch orders"
    });
  }
});

// GET SINGLE ORDER
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: "Invalid order ID"
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        error: "Order not found"
      });
    }

    res.json(order);

  } catch (error) {
    res.status(500).json({
      error: "Unable to fetch order"
    });
  }
});

module.exports = router;
