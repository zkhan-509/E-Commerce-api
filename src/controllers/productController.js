const Product = require("../models/Product")

// ─── GET /api/products ────────────────────────────────────────────────────────
// Features: search, filter by category, sort, pagination
exports.getProducts = async (req, res, next) => {
  try {
    const { search, category, sort, page = 1, limit = 10, minPrice, maxPrice } = req.query

    // Filter object banao
    const filter = {}

    if (search) {
      filter.$or = [
        { name:        { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ]
    }

    if (category)  filter.category = category
    if (minPrice || maxPrice) {
      filter.price = {}
      if (minPrice) filter.price.$gte = Number(minPrice)
      if (maxPrice) filter.price.$lte = Number(maxPrice)
    }

    // Sort options
    const sortMap = {
      "price-asc":  { price:     1 },
      "price-desc": { price:    -1 },
      "newest":     { createdAt:-1 },
      "rating":     { rating:   -1 },
    }
    const sortBy = sortMap[sort] || { createdAt: -1 }

    const skip  = (Number(page) - 1) * Number(limit)
    const total = await Product.countDocuments(filter)

    const products = await Product.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(Number(limit))
      .populate("createdBy", "name")

    res.json({
      success: true,
      count:   products.length,
      total,
      pages:   Math.ceil(total / Number(limit)),
      page:    Number(page),
      products,
    })
  } catch (err) { next(err) }
}

// ─── GET /api/products/:id ────────────────────────────────────────────────────
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("createdBy", "name email")
    if (!product) return res.status(404).json({ success: false, message: "Product not found" })
    res.json({ success: true, product })
  } catch (err) { next(err) }
}

// ─── POST /api/products (Admin only) ─────────────────────────────────────────
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create({ ...req.body, createdBy: req.user._id })
    res.status(201).json({ success: true, message: "Product created!", product })
  } catch (err) { next(err) }
}

// ─── PUT /api/products/:id (Admin only) ──────────────────────────────────────
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!product) return res.status(404).json({ success: false, message: "Product not found" })
    res.json({ success: true, message: "Product updated!", product })
  } catch (err) { next(err) }
}

// ─── DELETE /api/products/:id (Admin only) ───────────────────────────────────
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) return res.status(404).json({ success: false, message: "Product not found" })
    res.json({ success: true, message: "Product deleted!" })
  } catch (err) { next(err) }
}

// ─── POST /api/products/:id/review (User) ────────────────────────────────────
exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ success: false, message: "Product not found" })

    // Ek user ek hi review de sakta hai
    const alreadyReviewed = product.reviews.find(
      r => r.user.toString() === req.user._id.toString()
    )
    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: "You already reviewed this product" })
    }

    product.reviews.push({ user: req.user._id, name: req.user.name, rating, comment })
    product.numReviews = product.reviews.length
    product.rating     = product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length

    await product.save()
    res.status(201).json({ success: true, message: "Review added!" })
  } catch (err) { next(err) }
}
