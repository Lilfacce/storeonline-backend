import { pool } from "../database/db.js"; // ✅ usa la ruta real de conexión
import fs from "fs";
import path from "path";

// 📁 Ruta donde se guardarán los backups temporales
const backupPath = path.resolve("backups");

export const generarBackup = async (req, res) => {
  try {
    // Crear carpeta si no existe
    if (!fs.existsSync(backupPath)) {
      fs.mkdirSync(backupPath, { recursive: true });
    }

    // ✅ Tablas a respaldar
    const tablas = [
      "usuarios",
      "productos",
      "sucursales",
      "inventarios",
      "ventas",
      "detalle_ventas",
      "cotizaciones",
      "detalle_cotizacion", // 👈 nombre real en singular (corrige si aplica)
    ];

    const backup = {};

    // Recorremos todas las tablas y extraemos sus datos
    for (const tabla of tablas) {
      const [rows] = await pool.query(`SELECT * FROM ${tabla}`);
      backup[tabla] = rows;
    }

    // Generar nombre único del archivo
    const fileName = `backup_storeonline_${new Date()
      .toISOString()
      .replace(/[:.]/g, "-")}.json`;

    const filePath = path.join(backupPath, fileName);

    // Guardar temporalmente el archivo
    fs.writeFileSync(filePath, JSON.stringify(backup, null, 2));

    // Enviar para descarga
    res.download(filePath, fileName, (err) => {
      if (err) console.error("Error enviando backup:", err);
      // Eliminar archivo temporal después de la descarga
      fs.unlink(filePath, () => {});
    });
  } catch (err) {
    console.error("Error generando backup:", err);
    res.status(500).json({ message: "Error generando backup" });
  }
};
