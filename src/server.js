// storeonline-backend/src/server.js
import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { pool } from "./database/db.js"; // ✅ conexión correcta

// Cargar variables de entorno
dotenv.config();

// ✅ Importar todas las rutas
import productosRoutes from "./routes/productos.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import sucursalesRoutes from "./routes/sucursales.routes.js";
import authRoutes from "./routes/auth.routes.js";
import inventarioRoutes from "./routes/inventario.routes.js";
import ventasRoutes from "./routes/ventas.routes.js";
import cotizacionesRoutes from "./routes/cotizaciones.routes.js";
import reportesRoutes from "./routes/reportes.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import backupRoutes from "./routes/backup.routes.js";
import restoreRoutes from "./routes/restore.routes.js";
import logsRoutes from "./routes/logs.routes.js";
import { iniciarBackupAutomatico } from "./utils/backupScheduler.js";

const app = express();

// 🧩 Middlewares
app.use(cors());
app.use(express.json());

// 📸 Configurar carpeta pública para imágenes
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/images", express.static(path.join(__dirname, "../public/images")));

// 🧭 Rutas principales del backend
app.use("/productos", productosRoutes);
app.use("/usuarios", usuariosRoutes);
app.use("/sucursales", sucursalesRoutes);
app.use("/auth", authRoutes);
app.use("/inventario", inventarioRoutes);
app.use("/ventas", ventasRoutes);
app.use("/cotizaciones", cotizacionesRoutes);
app.use("/reportes", reportesRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/backup", backupRoutes);
app.use("/restore", restoreRoutes);
app.use("/logs", logsRoutes);
iniciarBackupAutomatico();

// 🔍 Ruta base (para probar conexión)
app.get("/", (req, res) => {
  res.json({ message: "🚀 API StoreOnline funcionando correctamente" });
});

// 🚀 Iniciar servidor y probar conexión a MySQL
const PORT = process.env.PORT || 3001;
app.listen(PORT, async () => {
  try {
    await pool.query("SELECT 1");
    console.log(`✅ Servidor y base de datos conectados correctamente (puerto ${PORT})`);
  } catch (err) {
    console.error("❌ Error al conectar con MySQL:", err);
  }
});
