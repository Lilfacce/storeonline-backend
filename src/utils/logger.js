// storeonline-backend/src/utils/logger.js
import { pool } from "../database/db.js";

/**
 * Registra una acción en la tabla `logs`.
 * Guarda el usuario, rol, acción, entidad, descripción, IP y navegador.
 */
export async function logAction({
  req,
  user = {},
  accion,
  entidad,
  id_entidad = null,
  id_sucursal = null,
  descripcion = "",
}) {
  try {
    const id_usuario = user?.id || null;
    const rol = user?.rol || null;
    const ip = req?.ip || req?.connection?.remoteAddress || null;
    const user_agent = req?.headers["user-agent"] || "Desconocido";

    await pool.query(
      `INSERT INTO logs 
        (id_usuario, rol, accion, descripcion, ip, user_agent, entidad, id_entidad, id_sucursal)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id_usuario, rol, accion, descripcion, ip, user_agent, entidad, id_entidad, id_sucursal]
    );

    console.log(
      `📝 Log registrado: [${accion}] ${entidad} por ${rol || "N/A"} (#${id_usuario || "sin ID"})`
    );
  } catch (err) {
    console.error("❌ Error registrando log:", err.message);
  }
}
