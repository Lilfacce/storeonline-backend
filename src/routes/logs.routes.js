// storeonline-backend/src/routes/logs.routes.js
import { Router } from "express";
import verifyToken from "../middleware/verifyToken.js";
import { requireRole } from "../middleware/requireRole.js";
import { listarLogs } from "../controllers/logs.controller.js";

const router = Router();

// Solo los admin o gerentes pueden ver los logs
router.get("/", verifyToken, requireRole(["admin", "gerente"]), listarLogs);

export default router;
