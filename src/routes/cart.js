const router = require("express").Router()
const { protect } = require("../middleware/auth")
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cartController")

// Sab routes protected hain — login zaroori
router.use(protect)

router.get("/",              getCart)
router.post("/",             addToCart)
router.put("/:itemId",       updateCartItem)
router.delete("/clear",      clearCart)
router.delete("/:itemId",    removeFromCart)

module.exports = router
