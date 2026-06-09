require("dotenv").config()
const express      = require("express")
const cors         = require("cors")
const morgan       = require("morgan")
const connectDB    = require("./config/db")
const errorHandler = require("./middleware/errorHandler")

// Routes
const authRoutes    = require("./routes/auth")
const productRoutes = require("./routes/products")
const cartRoutes    = require("./routes/cart")
const orderRoutes   = require("./routes/orders")

const app = express()

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors())
app.use(express.json())
app.use(morgan("dev"))

// ── Database connect ──────────────────────────────────────────────────────────
connectDB()

// ── API Routes ────────────────────────────────────────────────────────────────
app.use("/api/auth",     authRoutes)
app.use("/api/products", productRoutes)
app.use("/api/cart",     cartRoutes)
app.use("/api/orders",   orderRoutes)

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    message: "🛒 E-Commerce API is running!",
    version: "1.0.0",
    endpoints: {
      auth:     "/api/auth",
      products: "/api/products",
      cart:     "/api/cart",
      orders:   "/api/orders",
    },
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
})

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler)

// ── Start server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  console.log(`Docs: See README.md for all API endpoints`)
})
