import { Router } from "express";
import { 
  listarInventario, 
  ajustarInventario, 
  trasladarInventario,
  actualizarUbicacion
} from "../controllers/inventario.controller.js";

const router = Router();

router.get("/", listarInventario);
router.post("/", ajustarInventario);
router.put("/:id_inventario", actualizarUbicacion);  // 🆕 actualizar ubicación o cantidad
router.post("/trasladar", trasladarInventario);

export default router;
