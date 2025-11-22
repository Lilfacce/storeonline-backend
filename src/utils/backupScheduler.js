import cron from "node-cron";
import fs from "fs";
import path from "path";
import { pool } from "../database/db.js";
import { logAction } from "./logger.js";

const BACKUP_DIR = path.resolve("backups");

/**
 * Genera un backup automático completo o diferencial.
 */
async function generarBackup(tipo = "completo") {
  try {
    if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });

    const fecha = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `backup_${tipo}_${fecha}.json`;
    const filePath = path.join(BACKUP_DIR, fileName);

    // ✅ Si es completo: incluye todo
    const tablas = [
      "usuarios",
      "productos",
      "sucursales",
      "inventarios",
      "ventas",
      "detalle_ventas",
      "cotizaciones",
      "detalle_cotizacion",
      "logs",
    ];

    const backup = {};
    for (const tabla of tablas) {
      let query = `SELECT * FROM ${tabla}`;
      // 📅 Diferencial: solo registros recientes
      if (tipo === "diferencial" && tabla !== "logs") {
        query += " WHERE fecha >= DATE_SUB(NOW(), INTERVAL 1 DAY)";
      }
      const [rows] = await pool.query(query);
      backup[tabla] = rows;
    }

    fs.writeFileSync(filePath, JSON.stringify(backup, null, 2));
    console.log(`✅ Backup ${tipo} creado automáticamente: ${fileName}`);

    // 🧾 Registrar log
    await logAction({
      req: {},
      user: { id: 0, rol: "sistema" },
      accion: "BACKUP_AUTO",
      entidad: "sistema",
      descripcion: `Backup ${tipo} automático creado (${fileName})`,
    });

  } catch (err) {
    console.error("❌ Error en backup automático:", err.message);
  }
}

/**
 * Programa los backups automáticos con diferentes frecuencias
 */
export function iniciarBackupAutomatico() {
  console.log("🕒 Programador de backups iniciado...");

  // 🧭 Backup completo: cada domingo a las 2:00 AM
  cron.schedule("0 2 * * 0", () => generarBackup("completo"));

  // 🧭 Backup diferencial: todos los días a las 2:30 AM
  cron.schedule("30 2 * * *", () => generarBackup("diferencial"));

  // (Opcional) Incremental: cada 6 horas
  // cron.schedule("0 */6 * * *", () => generarBackup("incremental"));
}
