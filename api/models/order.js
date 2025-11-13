// models/Order.js
import mongoose from "mongoose";
const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref:"User" },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref:"Product" },
    qty: Number,
    priceAtPurchase: Number
  }],
  total: Number,
  paymentProvider: { type:String, enum:["mercadopago","webpay"] },
  paymentStatus: { type:String, enum:["pending","approved","rejected"], default:"pending" },
  providerRef: String
}, { timestamps:true });
export default mongoose.model("Order", orderSchema);
