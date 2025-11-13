// routes/moon.js
import { Router } from "express";
const router = Router();

// cálculo local de fase lunar (fallback)
function localMoonPhase(dateStr) {
  const date = dateStr ? new Date(dateStr) : new Date();
  const newMoon = new Date(Date.UTC(2001, 0, 6, 18, 14));
  const synodic = 29.530588853; // días
  const days = (date - newMoon) / (1000 * 60 * 60 * 24);
  let phase = days % synodic;
  if (phase < 0) phase += synodic;
  const idx = Math.round((phase / synodic) * 29) % 30;

  const label =
    idx === 0  ? "Luna nueva" :
    idx <= 2   ? "Creciente muy fina" :
    idx < 7    ? "Creciente" :
    idx === 7  ? "Cuarto creciente" :
    idx < 14   ? "Gibosa creciente" :
    idx === 15 ? "Luna llena" :
    idx < 22   ? "Gibosa menguante" :
    idx === 22 ? "Cuarto menguante" :
    idx < 29   ? "Menguante" : "Luna nueva aprox.";

  return { date: date.toISOString().slice(0,10), phaseIndex: idx, label };
}

router.get("/phase", (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0,10);
  res.json(localMoonPhase(date));
});

export default router;
