// storeonline-backend/src/routes/productos.routes.js
import { Router } from "express";
import { getProductos, addProducto } from "../controllers/productos.controller.js";
import verifyToken from "../middleware/verifyToken.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();

// Públicos
router.get("/", getProductos);

// Solo admin o gerente pueden agregar
router.post("/", verifyToken, requireRole(["admin"]), addProducto);

export default router;
