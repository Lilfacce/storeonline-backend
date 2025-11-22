// storeonline-backend/src/utils/registrarLog.js
import { pool } from "../database/db.js";

/**
 * Registra una acción en la tabla logs
 * @param {object} user - Objeto del usuario (id, rol)
 * @param {string} accion - Tipo de acción ("venta", "delete", "update", etc.)
 * @param {string} entidad - Entidad afectada (ej: "venta", "producto", etc.)
 * @param {number|null} idEntidad - ID del registro afectado
 * @param {string} descripcion - Detalle de la acción
 * @param {number|null} idSucursal - ID de la sucursal, si aplica
 */
export async function registrarLog(user, accion, entidad, idEntidad, descripcion, idSucursal = null) {
  try {
    const id_usuario = user?.id || null;
    const rol = user?.rol || null;

    await pool.query(
      `INSERT INTO logs (id_usuario, rol, accion, entidad, id_entidad, descripcion, id_sucursal) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id_usuario, rol, accion, entidad, idEntidad, descripcion, idSucursal]
    );
  } catch (err) {
    console.error("Error registrando log:", err);
  }
}
