// routes/products.js
import { Router } from "express";
import Product from "../models/product.js";
const router = Router();

router.get("/", async (_req, res) => {
  const items = await Product.find().limit(100).sort({ createdAt: -1 });
  res.json(items);
});

router.get("/:id", async (req, res) => {
  const item = await Product.findById(req.params.id);
  if (!item) return res.status(404).json({ message:"No encontrado" });
  res.json(item);
});

export default router;
