import { Router } from "express";
import verifyToken from "../middleware/verifyToken.js";
import { requireRole } from "../middleware/requireRole.js";
import {
  obtenerReportes,
  productosMasVendidos,
  clientesFrecuentes,
  comprasPorFecha,
  topProductosVendidos,
  productosConBajoStock,
} from "../controllers/reportes.controller.js";

const router = Router();

// 🔒 Solo admin o gerente pueden ver reportes
router.get("/", verifyToken, requireRole(["admin", "gerente"]), obtenerReportes);
router.get("/productos-vendidos", verifyToken, requireRole(["admin", "gerente"]), productosMasVendidos);
router.get("/clientes-frecuentes", verifyToken, requireRole(["admin", "gerente"]), clientesFrecuentes);
router.get("/compras-fecha", verifyToken, requireRole(["admin", "gerente"]), comprasPorFecha);
router.get("/top-productos", verifyToken, requireRole(["admin", "gerente"]), topProductosVendidos);
router.get("/stock-bajo", verifyToken, requireRole(["admin", "gerente"]), productosConBajoStock);

export default router;
