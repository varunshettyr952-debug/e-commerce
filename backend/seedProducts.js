
require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
  {
    name: "Wireless Headphones",
    description: "Bluetooth headphones with clear sound.",
    price: 1499,
    category: "Electronics",
    image: "/images/headphones.jpg",
    stock: 25
  },
  {
    name: "Smart Watch",
    description: "Smart watch with fitness tracking.",
    price: 2499,
    category: "Electronics",
    image: "/images/watch.jpg",
    stock: 20
  },
  {
    name: "Running Shoes",
    description: "Comfortable lightweight running shoes.",
    price: 1999,
    category: "Fashion",
    image: "/images/shoes.jpg",
    stock: 30
  },
  {
    name: "Travel Backpack",
    description: "Spacious backpack for everyday use.",
    price: 899,
    category: "Accessories",
    image: "/images/backpack.jpg",
    stock: 40
  },
  {
    name: "Gaming Keyboard",
    description: "RGB gaming keyboard.",
    price: 1799,
    category: "Electronics",
    image: "/images/keyboard.jpg",
    stock: 15
  },
  {
    name: "Wireless Mouse",
    description: "Comfortable wireless optical mouse.",
    price: 699,
    category: "Electronics",
    image: "/images/mouse.jpg",
    stock: 35
  },
  {
    name: "Cotton T-Shirt",
    description: "Comfortable casual cotton T-shirt.",
    price: 499,
    category: "Fashion",
    image: "/images/tshirt.jpg",
    stock: 50
  },
  {
    name: "Stylish Sunglasses",
    description: "Modern sunglasses for everyday wear.",
    price: 799,
    category: "Accessories",
    image: "/images/sunglasses.jpg",
    stock: 25
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    for (const product of products) {
      await Product.updateOne(
        { name: product.name },
        { $setOnInsert: product },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Sample products are ready!");

  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
