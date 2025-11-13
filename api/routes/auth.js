// routes/auth.js
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const router = Router();

// Helper para generar JWT
function generateToken(user) {
  return jwt.sign(
    {
      uid: user._id,
      role: user.role || "customer"
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d"
    }
  );
}

// REGISTRO
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    // Validaciones básicas
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Todos los campos son obligatorios." });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "La contraseña debe tener mínimo 8 caracteres." });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Revisar si el correo ya existe
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(409).json({ message: "El correo ya está registrado." });
    }

    // Crear hash de contraseña
    const passwordHash = await bcrypt.hash(password, 12);

    // Guardar usuario
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: "customer"
    });

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (e) {
    console.error("Error en registro:", e);
    res.status(500).json({ message: "Error al registrar usuario." });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "Email y contraseña obligatorios." });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: "Credenciales inválidas." });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);

    if (!ok) {
      return res.status(401).json({ message: "Credenciales inválidas." });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (e) {
    console.error("Error en login:", e);
    res.status(500).json({ message: "Error al iniciar sesión." });
  }
});

export default router;
