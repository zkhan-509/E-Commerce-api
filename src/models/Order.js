const mongoose = require("mongoose")

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        product:  { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name:     String,
        quantity: Number,
        price:    Number,
      },
    ],
    shippingAddress: {
      street:  { type: String, required: true },
      city:    { type: String, required: true },
      country: { type: String, required: true },
    },
    totalPrice:  { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    isPaid:   { type: Boolean, default: false },
    paidAt:   Date,
  },
  { timestamps: true }
)

module.exports = mongoose.model("Order", orderSchema)
