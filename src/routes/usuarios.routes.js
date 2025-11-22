import { Router } from "express";
import {
  obtenerUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
} from "../controllers/usuarios.controller.js";
import verifyToken from "../middleware/verifyToken.js";
import { requireRole } from "../middleware/requireRole.js"; // 👈 también con llaves

const router = Router();

// 👤 Solo usuarios autenticados con rol válido pueden acceder
router.get("/", verifyToken, requireRole(["admin", "gerente"]), obtenerUsuarios);
router.get("/:id", verifyToken, requireRole(["admin", "gerente"]), obtenerUsuario);
router.post("/", verifyToken, requireRole(["gerente"]), crearUsuario);
router.put("/:id", verifyToken, requireRole(["gerente"]), actualizarUsuario);
router.delete("/:id", verifyToken, requireRole(["gerente"]), eliminarUsuario);

export default router;
