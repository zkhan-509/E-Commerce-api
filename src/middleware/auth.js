const jwt  = require("jsonwebtoken")
const User = require("../models/User")

// ✅ Token verify karo — protected routes ke liye
const protect = async (req, res, next) => {
  try {
    let token

    // Header se token lo: "Bearer <token>"
    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1]
    }

    if (!token) {
      return res.status(401).json({ success: false, message: "Not authorized. Please login." })
    }

    // Token verify karo
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // User DB se lo
    req.user = await User.findById(decoded.id)
    if (!req.user) {
      return res.status(401).json({ success: false, message: "User not found." })
    }

    next()
  } catch (err) {
    return res.status(401).json({ success: false, message: "Token invalid or expired." })
  }
}

// ✅ Admin only routes
const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ success: false, message: "Admin access required." })
  }
  next()
}

module.exports = { protect, adminOnly }
