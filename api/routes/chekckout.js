// api/routes/checkout.js
import express, { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import Cart from "../models/cart.js";
import Order from "../models/order.js";

const router = Router();

// Carga opcional de mercadopago para evitar que el server caiga si no está instalado
let mp = null;
const MP_TOKEN = process.env.MP_ACCESS_TOKEN;

try {
  // top-level dynamic import (ESM)
  const mpPkg = await import("mercadopago");
  mp = mpPkg.default;
  if (MP_TOKEN) {
    mp.configure({ access_token: MP_TOKEN });
    console.log("✅ MercadoPago configurado");
  } else {
    console.warn("⚠️  MP_ACCESS_TOKEN no definido. Checkout MP deshabilitado.");
  }
} catch (e) {
  console.warn("⚠️  Paquete 'mercadopago' no instalado. Checkout MP deshabilitado.");
}

// POST /checkout/mercadopago
router.post("/mercadopago", requireAuth, async (req, res) => {
  // Si no hay MP o token, explicamos el motivo y evitamos crash
  if (!mp || !MP_TOKEN) {
    return res.status(503).json({
      message:
        "Checkout con MercadoPago no está disponible. Instala 'mercadopago' y define MP_ACCESS_TOKEN en .env."
    });
  }

  const cart = await Cart.findOne({ user: req.user.uid }).populate("items.product");
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: "Carrito vacío" });
  }

  const items = cart.items.map((i) => ({
    title: i.product.title,
    quantity: Number(i.qty),
    unit_price: Number(i.product.price),
    currency_id: "CLP"
  }));

  const preference = {
    items,
    back_urls: {
      success: `${process.env.FRONTEND_URL}/pago-exitoso`,
      failure: `${process.env.FRONTEND_URL}/pago-fallido`,
      pending: `${process.env.FRONTEND_URL}/pago-pendiente`
    },
    auto_return: "approved",
    notification_url: `${process.env.API_URL}/checkout/webhook/mercadopago`
  };

  const { body } = await mp.preferences.create(preference);

  // Crea orden en estado pending
  await Order.create({
    user: req.user.uid,
    items: cart.items.map((i) => ({
      product: i.product._id,
      qty: i.qty,
      priceAtPurchase: i.product.price
    })),
    total: cart.items.reduce((sum, i) => sum + i.qty * i.product.price, 0),
    paymentProvider: "mercadopago",
    providerRef: body.id,
    paymentStatus: "pending"
  });

  res.json({ init_point: body.init_point, id: body.id });
});

// Webhook (simple, para completar luego con verificación)
router.post("/webhook/mercadopago", express.json(), async (req, res) => {
  // TODO: validar evento (según docs de MP) y actualizar Order.paymentStatus
  res.sendStatus(200);
});

export default router;
