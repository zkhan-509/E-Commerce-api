const jwt  = require("jsonwebtoken")
const User = require("../models/User")

// JWT token generate karo
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN })

// ─── POST /api/auth/register ──────────────────────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body

    const exists = await User.findOne({ email })
    if (exists) {
      return res.status(400).json({ success: false, message: "Email already registered" })
    }

    const user  = await User.create({ name, email, password })
    const token = signToken(user._id)

    res.status(201).json({
      success: true,
      message: "Registered successfully!",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    })
  } catch (err) { next(err) }
}

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password required" })
    }

    // Password bhi select karo (model mein select:false hai)
    const user = await User.findOne({ email }).select("+password")
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" })
    }

    const token = signToken(user._id)

    res.json({
      success: true,
      message: "Logged in successfully!",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    })
  } catch (err) { next(err) }
}

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user })
}

// ─── PUT /api/auth/update-profile ────────────────────────────────────────────
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, address } = req.body
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, address },
      { new: true, runValidators: true }
    )
    res.json({ success: true, user })
  } catch (err) { next(err) }
}

// ─── PUT /api/auth/change-password ───────────────────────────────────────────
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body
    const user = await User.findById(req.user._id).select("+password")

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ success: false, message: "Current password is wrong" })
    }

    user.password = newPassword
    await user.save()

    res.json({ success: true, message: "Password changed successfully!" })
  } catch (err) { next(err) }
}
