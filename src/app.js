// storeonline-backend/src/app.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import productosRoutes from "./routes/productos.routes.js";
import inventarioRoutes from "./routes/inventario.routes.js";
import ventasRoutes from "./routes/ventas.routes.js";
import reportesRoutes from "./routes/reportes.routes.js";
import cotizacionesRoutes from "./routes/cotizaciones.routes.js";
import sucursalesRoutes from "./routes/sucursales.routes.js";
import backupRoutes from "./routes/backup.routes.js";

import verifyToken from "./middleware/verifyToken.js"; // ✅ Importar middleware de autenticación

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/usuarios", verifyToken, usuariosRoutes);
app.use("/api/productos", verifyToken, productosRoutes);
app.use("/api/inventario", verifyToken, inventarioRoutes);
app.use("/api/ventas", verifyToken, ventasRoutes);
app.use("/api/reportes", verifyToken, reportesRoutes);
app.use("/api/cotizaciones", verifyToken, cotizacionesRoutes);
app.use("/api/sucursales", verifyToken, sucursalesRoutes);
app.use("/api/backup", verifyToken, backupRoutes);

app.get("/", (req, res) => {
  res.json({
    ok: true,
    message: "✅ API StoreOnline corriendo correctamente",
    version: "1.0.0",
    time: new Date().toISOString(),
  });
});

export default app;
