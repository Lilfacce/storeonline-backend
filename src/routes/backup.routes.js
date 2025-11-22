import { Router } from "express";
import { generarBackup } from "../controllers/backup.controller.js";
import verifyToken from "../middleware/verifyToken.js";

const router = Router();

// 🔒 Solo usuarios autenticados pueden generar backups
router.get("/", verifyToken, generarBackup);

export default router;
