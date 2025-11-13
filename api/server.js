// api/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config(); // lee .env

const app = express();

// ---------------------------
// CORS
// ---------------------------
const ORIGINS = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map(s => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: ORIGINS.length ? ORIGINS : "*",
    credentials: true
  })
);

app.use(express.json());

// ---------------------------
// Conexión a MongoDB
// ---------------------------
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "shilucmoon"
    });
    console.log("✅ MongoDB conectado correctamente");
  } catch (err) {
    console.error("❌ Error conectando a MongoDB:", err.message);
  }
}
connectDB();

// ---------------------------
// Importar rutas
// ---------------------------
import authRoutes from "../api/routes/auth.js";
import productRoutes from "../api/routes/product.js";
import cartRoutes from "../api/routes/cart.js";
import checkoutRoutes from "../api/routes/chekckout.js";
import moonRoutes from "../api/routes/moon.js";

// ---------------------------
// Usar rutas
// ---------------------------
app.use("/auth", authRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/checkout", checkoutRoutes);
app.use("/moon", moonRoutes);

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({ status: "API funcionando" });
});

// ---------------------------
// Levantar servidor
// ---------------------------
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✅ API corriendo en http://localhost:${PORT}`);
  console.log("🌐 CORS permitido para:", ORIGINS);
});
