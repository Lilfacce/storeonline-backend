// storeonline-backend/src/controllers/sucursales.controller.js
import { pool } from "../database/db.js";

/**
 * Listar todas las sucursales
 */
export const listarSucursales = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nombre, direccion FROM sucursales ORDER BY id DESC"
    );
    return res.json(rows);
  } catch (err) {
    console.error("listarSucursales:", err);
    return res.status(500).json({ message: "Error al listar sucursales" });
  }
};

/**
 * Obtener una sucursal por ID
 */
export const obtenerSucursal = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      "SELECT id, nombre, direccion FROM sucursales WHERE id = ?",
      [id]
    );
    if (!rows.length)
      return res.status(404).json({ message: "Sucursal no encontrada" });
    return res.json(rows[0]);
  } catch (err) {
    console.error("obtenerSucursal:", err);
    return res.status(500).json({ message: "Error al obtener sucursal" });
  }
};

/**
 * Crear nueva sucursal
 */
export const crearSucursal = async (req, res) => {
  try {
    const { nombre, direccion } = req.body;
    if (!nombre || !direccion)
      return res
        .status(400)
        .json({ message: "Nombre y dirección son requeridos" });

    const [result] = await pool.query(
      "INSERT INTO sucursales (nombre, direccion) VALUES (?, ?)",
      [nombre, direccion]
    );

    return res
      .status(201)
      .json({ message: "Sucursal creada", id: result.insertId });
  } catch (err) {
    console.error("crearSucursal:", err);
    return res.status(500).json({ message: "Error al crear sucursal" });
  }
};

/**
 * Actualizar sucursal existente
 */
export const actualizarSucursal = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, direccion } = req.body;

    const [result] = await pool.query(
      "UPDATE sucursales SET nombre = ?, direccion = ? WHERE id = ?",
      [nombre, direccion, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Sucursal no encontrada" });

    return res.json({ message: "Sucursal actualizada correctamente" });
  } catch (err) {
    console.error("actualizarSucursal:", err);
    return res.status(500).json({ message: "Error al actualizar sucursal" });
  }
};

/**
 * Eliminar sucursal
 */
export const eliminarSucursal = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query("DELETE FROM sucursales WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Sucursal no encontrada" });

    return res.json({ message: "Sucursal eliminada correctamente" });
  } catch (err) {
    console.error("eliminarSucursal:", err);
    return res.status(500).json({ message: "Error al eliminar sucursal" });
  }
};
