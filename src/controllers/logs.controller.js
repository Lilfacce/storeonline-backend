// src/controllers/logs.controller.js
import { pool } from "../database/db.js";

export const listarLogs = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        l.id,
        u.nombre AS usuario,
        l.rol,
        l.entidad,
        l.id_entidad,
        l.descripcion,
        l.id_sucursal,
        l.fecha
      FROM logs l
      LEFT JOIN usuarios u ON l.id_usuario = u.id
      ORDER BY l.fecha DESC
      LIMIT 100;
    `);
    res.json(rows);
  } catch (err) {
    console.error("Error obteniendo logs:", err);
    res.status(500).json({ message: "Error al obtener los logs" });
  }
};
