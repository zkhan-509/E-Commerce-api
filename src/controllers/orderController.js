const Order   = require("../models/Order")
const Cart    = require("../models/Cart")
const Product = require("../models/Product")

// ─── POST /api/orders (place order from cart) ─────────────────────────────────
exports.placeOrder = async (req, res, next) => {
  try {
    const { shippingAddress } = req.body

    const cart = await Cart.findOne({ user: req.user._id })
      .populate("items.product", "name price stock")

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty" })
    }

    // Stock check karo
    for (const item of cart.items) {
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock for ${item.product.name}`,
        })
      }
    }

    // Order items prepare karo
    const orderItems = cart.items.map(i => ({
      product:  i.product._id,
      name:     i.product.name,
      quantity: i.quantity,
      price:    i.price,
    }))

    // Order create karo
    const order = await Order.create({
      user:            req.user._id,
      items:           orderItems,
      shippingAddress,
      totalPrice:      cart.totalPrice,
    })

    // Stock reduce karo
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity },
      })
    }

    // Cart clear karo
    await Cart.findOneAndDelete({ user: req.user._id })

    res.status(201).json({ success: true, message: "Order placed!", order })
  } catch (err) { next(err) }
}

// ─── GET /api/orders/my (user ke apne orders) ────────────────────────────────
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
    res.json({ success: true, count: orders.length, orders })
  } catch (err) { next(err) }
}

// ─── GET /api/orders/:id ──────────────────────────────────────────────────────
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email")
    if (!order) return res.status(404).json({ success: false, message: "Order not found" })

    // Only own order or admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" })
    }

    res.json({ success: true, order })
  } catch (err) { next(err) }
}

// ─── GET /api/orders (Admin — all orders) ────────────────────────────────────
exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
    const total = orders.reduce((sum, o) => sum + o.totalPrice, 0)
    res.json({ success: true, count: orders.length, totalRevenue: total, orders })
  } catch (err) { next(err) }
}

// ─── PUT /api/orders/:id/status (Admin) ──────────────────────────────────────
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ success: false, message: "Order not found" })

    order.status = status
    if (status === "delivered") { order.isPaid = true; order.paidAt = Date.now() }
    await order.save()

    res.json({ success: true, message: `Order marked as ${status}`, order })
  } catch (err) { next(err) }
}
