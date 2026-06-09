const router = require("express").Router()
const { protect } = require("../middleware/auth")
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
} = require("../controllers/authController")

// Public routes
router.post("/register",         register)
router.post("/login",            login)

// Protected routes (login zaroori hai)
router.get("/me",                protect, getMe)
router.put("/update-profile",    protect, updateProfile)
router.put("/change-password",   protect, changePassword)

module.exports = router
