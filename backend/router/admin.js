
const express = require("express");

const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// Protect all admin routes
router.use(authMiddleware);
router.use(adminMiddleware);

// DASHBOARD STATISTICS
router.get("/stats", async (req, res) => {
  try {
    const totalCustomers = await User.countDocuments({
      role: { $ne: "admin" }
    });

    const totalProducts = await Product.countDocuments();

    const totalOrders = await Order.countDocuments();

    const pendingOrders = await Order.countDocuments({
      orderStatus: "Placed"
    });

    const deliveredOrders = await Order.countDocuments({
      orderStatus: "Delivered"
    });

    const revenue = await Order.aggregate([
      {
        $match: {
          orderStatus: { $ne: "Cancelled" }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalAmount" }
        }
      }
    ]);

    res.json({
      totalCustomers,
      totalProducts,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      totalRevenue: revenue[0]?.total || 0
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to load statistics"
    });
  }
});

// GET ALL CUSTOMERS
router.get("/customers", async (req, res) => {
  try {
    const customers = await User.find({
      role: { $ne: "admin" }
    })
      .select("name email role createdAt")
      .sort({ createdAt: -1 });

    res.json(customers);

  } catch (error) {
    res.status(500).json({
      error: "Unable to load customers"
    });
  }
});

// GET ALL PRODUCTS
router.get("/products", async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ createdAt: -1 });

    res.json(products);

  } catch (error) {
    res.status(500).json({
      error: "Unable to load products"
    });
  }
});

// GET ALL ORDERS
router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(orders);

  } catch (error) {
    res.status(500).json({
      error: "Unable to load orders"
    });
  }
});

module.exports = router;
