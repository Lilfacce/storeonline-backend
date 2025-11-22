// storeonline-backend/src/routes/auth.routes.js
import { Router } from "express";
import { login } from "../controllers/auth.controller.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const router = Router();

router.post("/login", login);

// GET /api/auth -> valida token enviado en Authorization: Bearer <token>
router.get("/", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const parts = authHeader.split(" ");
  if (parts.length !== 2) return res.status(401).json({ message: "Token error" });

  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) return res.status(401).json({ message: "Token malformado" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return res.json({ valid: true, usuario: decoded });
  } catch (err) {
    return res.status(401).json({ valid: false, message: "Token inválido" });
  }
});

export default router;
