import { Router } from "express";
import multer from "multer";
import { restaurarBackup } from "../controllers/restore.controller.js";
import verifyToken from "../middleware/verifyToken.js";

const upload = multer({ dest: "uploads/" });
const router = Router();

router.post("/", verifyToken, upload.single("backup"), restaurarBackup);

export default router;
