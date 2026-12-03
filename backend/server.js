const express = require("express");
const orderRoutes = require("./router/orders");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./router/auth");

const app = express();

const PORT = process.env.PORT || 5000;

const productRoutes = require("./router/products");
const adminRoutes = require("./router/admin");


// =========================
// MIDDLEWARE
// =========================

app.use(cors());

app.use(express.json());


// =========================
// MONGODB CONNECTION
// =========================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
  });


// =========================
// TEST ROUTE
// =========================

app.get("/", (req, res) => {
  res.send("Server is running!");
});


// =========================
// AUTH ROUTES
// =========================

app.use("/api", authRoutes);

app.use("/api/products", productRoutes);

app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);


// =========================
// START SERVER
// =========================

app.listen(PORT, () => {
  console.log(
    `Server running at http://localhost:${PORT}`
  );
});