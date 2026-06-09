const Cart    = require("../models/Cart")
const Product = require("../models/Product")

// ─── GET /api/cart ────────────────────────────────────────────────────────────
exports.getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate("items.product", "name image price stock")

    if (!cart) return res.json({ success: true, cart: { items: [], totalPrice: 0 } })

    res.json({ success: true, cart })
  } catch (err) { next(err) }
}

// ─── POST /api/cart (add item) ────────────────────────────────────────────────
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body

    // Product check karo
    const product = await Product.findById(productId)
    if (!product) return res.status(404).json({ success: false, message: "Product not found" })
    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} items in stock` })
    }

    // Cart find ya naya banao
    let cart = await Cart.findOne({ user: req.user._id })
    if (!cart) cart = new Cart({ user: req.user._id, items: [] })

    // Agar product already cart mein hai
    const existingItem = cart.items.find(i => i.product.toString() === productId)

    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      cart.items.push({ product: productId, quantity, price: product.price })
    }

    cart.calcTotal()
    await cart.save()

    const populated = await Cart.findById(cart._id).populate("items.product", "name image price")
    res.json({ success: true, message: "Added to cart!", cart: populated })
  } catch (err) { next(err) }
}

// ─── PUT /api/cart/:itemId (update quantity) ──────────────────────────────────
exports.updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body
    const cart = await Cart.findOne({ user: req.user._id })
    if (!cart) return res.status(404).json({ success: false, message: "Cart not found" })

    const item = cart.items.id(req.params.itemId)
    if (!item) return res.status(404).json({ success: false, message: "Item not found in cart" })

    if (quantity <= 0) {
      item.deleteOne()
    } else {
      item.quantity = quantity
    }

    cart.calcTotal()
    await cart.save()
    res.json({ success: true, message: "Cart updated!", cart })
  } catch (err) { next(err) }
}

// ─── DELETE /api/cart/:itemId (remove one item) ───────────────────────────────
exports.removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
    if (!cart) return res.status(404).json({ success: false, message: "Cart not found" })

    cart.items = cart.items.filter(i => i._id.toString() !== req.params.itemId)
    cart.calcTotal()
    await cart.save()

    res.json({ success: true, message: "Item removed!", cart })
  } catch (err) { next(err) }
}

// ─── DELETE /api/cart (clear entire cart) ─────────────────────────────────────
exports.clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndDelete({ user: req.user._id })
    res.json({ success: true, message: "Cart cleared!" })
  } catch (err) { next(err) }
}
