import { Router } from "express";
import { registrarVenta, listarVentasDetallado } from "../controllers/ventas.controller.js";

const router = Router();

// 📦 Registrar una venta
router.post("/", registrarVenta);

// 📋 Listar todas las ventas con sus detalles
router.get("/", listarVentasDetallado);

export default router;
