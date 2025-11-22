import { Router } from "express";
import {
  listarCotizaciones,
  obtenerCotizacion,
  crearCotizacion,
  eliminarCotizacion,
  crearCotizacionPublica,
  productosDisponibles,
} from "../controllers/cotizaciones.controller.js";

const router = Router();

// Panel admin
router.get("/", listarCotizaciones);
router.get("/:id", obtenerCotizacion);
router.post("/", crearCotizacion);
router.delete("/:id", eliminarCotizacion);

// Pública (tienda)
router.post("/public", crearCotizacionPublica);
router.get("/public/productos", productosDisponibles);

export default router;
