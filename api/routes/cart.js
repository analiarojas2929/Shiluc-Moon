// routes/cart.js
import { Router } from "express";
import Cart from "../models/cart.js";
import Product from "../models/product.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.uid }).populate("items.product");
  res.json(cart || { items: [] });
});

router.post("/add", requireAuth, async (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message:"Producto no existe" });

  let cart = await Cart.findOne({ user: req.user.uid });
  if (!cart) cart = await Cart.create({ user: req.user.uid, items: [] });

  const idx = cart.items.findIndex(i => i.product.toString() === productId);
  if (idx >= 0) cart.items[idx].qty += qty;
  else cart.items.push({ product: productId, qty });

  await cart.save();
  res.json(cart);
});

router.post("/remove", requireAuth, async (req, res) => {
  const { productId } = req.body;
  const cart = await Cart.findOne({ user: req.user.uid });
  if (!cart) return res.json({ items: [] });

  cart.items = cart.items.filter(i => i.product.toString() !== productId);
  await cart.save();
  res.json(cart);
});

export default router;
