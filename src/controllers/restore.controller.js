import { pool } from "../database/db.js";
import fs from "fs";
import path from "path";

export const restaurarBackup = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No se subió ningún archivo" });

    const filePath = path.resolve(req.file.path);
    const contenido = fs.readFileSync(filePath, "utf8");
    const backup = JSON.parse(contenido);

    const tablas = Object.keys(backup);
    const conn = await pool.getConnection();

    await conn.beginTransaction();

    for (const tabla of tablas) {
      await conn.query(`DELETE FROM ${tabla}`); // limpia tabla
      const registros = backup[tabla];

      if (registros.length > 0) {
        const columnas = Object.keys(registros[0]);
        const valores = registros.map((r) => columnas.map((c) => r[c]));
        const placeholders = registros
          .map(() => `(${columnas.map(() => "?").join(",")})`)
          .join(",");

        const sql = `INSERT INTO ${tabla} (${columnas.join(",")}) VALUES ${placeholders}`;
        await conn.query(sql, valores.flat());
      }
    }

    await conn.commit();
    conn.release();
    fs.unlinkSync(filePath);

    res.json({ message: "✅ Base de datos restaurada correctamente" });
  } catch (err) {
    console.error("Error restaurando backup:", err);
    res.status(500).json({ message: "Error restaurando backup" });
  }
};
