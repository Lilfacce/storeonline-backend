import { Router } from "express";
import { obtenerResumenDashboard } from "../controllers/dashboard.controller.js";

const router = Router();
router.get("/", obtenerResumenDashboard);
export default router;
