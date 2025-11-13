// models/Product.js
import mongoose from "mongoose";
const productSchema = new mongoose.Schema({
  title: String,
  description: String,
  images: [String],
  price: { type:Number, required:true },
  category: { type:String, index:true },
  stock: { type:Number, default:0 }
}, { timestamps:true });
export default mongoose.model("Product", productSchema);
