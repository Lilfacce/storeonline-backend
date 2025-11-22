// storeonline-backend/src/routes/sucursales.routes.js
import { Router } from "express";
import {
  listarSucursales,
  obtenerSucursal,
  crearSucursal,
  actualizarSucursal,
  eliminarSucursal,
} from "../controllers/sucursales.controller.js";

const router = Router();

// Rutas CRUD de Sucursales
router.get("/", listarSucursales);       // Listar todas las sucursales
router.get("/:id", obtenerSucursal);     // Obtener una sucursal por ID
router.post("/", crearSucursal);         // Crear nueva sucursal
router.put("/:id", actualizarSucursal);  // Actualizar sucursal
router.delete("/:id", eliminarSucursal); // Eliminar sucursal

export default router;
