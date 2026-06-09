require("dotenv").config()
const mongoose = require("mongoose")
const bcrypt   = require("bcryptjs")
const User     = require("./models/User")
const Product  = require("./models/Product")

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI)
  console.log("🌱 Seeding database...")

  await User.deleteMany()
  await Product.deleteMany()

  // Admin user
  const admin = await User.create({
    name:     "Admin User",
    email:    "admin@shop.com",
    password: "admin123",
    role:     "admin",
  })

  // Normal user
  await User.create({
    name:     "Ahmed Ali",
    email:    "ahmed@test.com",
    password: "test123",
    role:     "user",
  })

  // Sample products
  await Product.insertMany([
    { name: "iPhone 15",       description: "Latest Apple smartphone",  price: 999,  category: "electronics", stock: 20, createdBy: admin._id },
    { name: "Nike Air Max",    description: "Comfortable running shoes", price: 120,  category: "clothing",    stock: 50, createdBy: admin._id },
    { name: "Clean Code Book", description: "By Robert C. Martin",       price: 35,   category: "books",       stock: 30, createdBy: admin._id },
    { name: "Laptop Stand",    description: "Adjustable aluminum stand", price: 45,   category: "electronics", stock: 15, createdBy: admin._id },
    { name: "Cricket Bat",     description: "Professional grade bat",    price: 80,   category: "sports",      stock: 10, createdBy: admin._id },
  ])

  console.log("✅ Seed done!")
  console.log("👤 Admin:  admin@shop.com / admin123")
  console.log("👤 User:   ahmed@test.com / test123")
  process.exit()
}

seed().catch(err => { console.error(err); process.exit(1) })
