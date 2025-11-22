import { pool } from "../database/db.js";

/**
 * 📋 Listar inventario (con producto, sucursal y ubicación)
 */
export const listarInventario = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        i.id_inventario AS id,
        i.id_producto AS producto_id,
        p.nombre AS producto,
        i.id_sucursal AS sucursal_id,
        s.nombre AS sucursal,
        i.cantidad,
        i.ubicacion,
        i.updated_at
      FROM inventarios i
      LEFT JOIN productos p ON p.id = i.id_producto
      LEFT JOIN sucursales s ON s.id = i.id_sucursal
      ORDER BY s.nombre, p.nombre;
    `);
    return res.json(rows);
  } catch (err) {
    console.error("listarInventario:", err);
    return res.status(500).json({ message: "Error al listar inventario" });
  }
};

/**
 * ✏️ Ajustar cantidad o crear inventario si no existe
 * body: { id_producto, id_sucursal, cantidad, ubicacion }
 */
export const ajustarInventario = async (req, res) => {
  try {
    const { id_producto, id_sucursal, cantidad, ubicacion } = req.body;

    if (!id_producto || !id_sucursal || cantidad === undefined) {
      return res.status(400).json({ message: "Datos incompletos" });
    }

    const [rows] = await pool.query(
      "SELECT * FROM inventarios WHERE id_producto = ? AND id_sucursal = ?",
      [id_producto, id_sucursal]
    );

    if (rows.length === 0) {
      const [result] = await pool.query(
        "INSERT INTO inventarios (id_producto, id_sucursal, cantidad, ubicacion) VALUES (?, ?, ?, ?)",
        [id_producto, id_sucursal, cantidad, ubicacion || null]
      );
      return res
        .status(201)
        .json({ message: "Inventario creado", id_inventario: result.insertId });
    } else {
      await pool.query(
        "UPDATE inventarios SET cantidad = ?, ubicacion = COALESCE(?, ubicacion) WHERE id_inventario = ?",
        [cantidad, ubicacion, rows[0].id_inventario]
      );
      return res.json({ message: "Inventario ajustado correctamente ✅" });
    }
  } catch (err) {
    console.error("ajustarInventario:", err);
    return res.status(500).json({ message: "Error al ajustar inventario" });
  }
};

/**
 * 📍 Actualizar solo ubicación o cantidad de un inventario existente
 * body: { cantidad?, ubicacion? }
 */
export const actualizarUbicacion = async (req, res) => {
  try {
    const { id_inventario } = req.params;
    const { cantidad, ubicacion } = req.body;

    await pool.query(
      `UPDATE inventarios SET 
        cantidad = COALESCE(?, cantidad), 
        ubicacion = COALESCE(?, ubicacion)
      WHERE id_inventario = ?`,
      [cantidad, ubicacion, id_inventario]
    );

    res.json({ message: "Inventario actualizado correctamente ✅" });
  } catch (err) {
    console.error("actualizarUbicacion:", err);
    res.status(500).json({ message: "Error al actualizar inventario" });
  }
};

/**
 * 🔄 Trasladar stock entre sucursales (transacción segura)
 * body: { id_producto, fromSucursalId, toSucursalId, cantidad }
 */
export const trasladarInventario = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { id_producto, fromSucursalId, toSucursalId, cantidad } = req.body;

    if (!id_producto || !fromSucursalId || !toSucursalId || !cantidad) {
      conn.release();
      return res.status(400).json({ message: "Datos incompletos para traslado" });
    }

    if (fromSucursalId === toSucursalId) {
      conn.release();
      return res.status(400).json({ message: "Origen y destino no pueden ser la misma sucursal" });
    }

    await conn.beginTransaction();

    // verificar existencia en origen
    const [origenRows] = await conn.query(
      "SELECT * FROM inventarios WHERE id_producto = ? AND id_sucursal = ? FOR UPDATE",
      [id_producto, fromSucursalId]
    );

    if (origenRows.length === 0 || origenRows[0].cantidad < cantidad) {
      await conn.rollback();
      conn.release();
      return res.status(400).json({ message: "Stock insuficiente en la sucursal origen" });
    }

    // descontar del origen
    await conn.query(
      "UPDATE inventarios SET cantidad = cantidad - ? WHERE id_inventario = ?",
      [cantidad, origenRows[0].id_inventario]
    );

    // sumar al destino (crear si no existe)
    const [destRows] = await conn.query(
      "SELECT * FROM inventarios WHERE id_producto = ? AND id_sucursal = ? FOR UPDATE",
      [id_producto, toSucursalId]
    );

    if (destRows.length === 0) {
      await conn.query(
        "INSERT INTO inventarios (id_producto, id_sucursal, cantidad) VALUES (?, ?, ?)",
        [id_producto, toSucursalId, cantidad]
      );
    } else {
      await conn.query(
        "UPDATE inventarios SET cantidad = cantidad + ? WHERE id_inventario = ?",
        [cantidad, destRows[0].id_inventario]
      );
    }

    await conn.commit();
    conn.release();
    return res.json({ message: "Traslado realizado con éxito 🚚" });
  } catch (err) {
    try {
      await conn.rollback();
    } catch {}
    conn.release();
    console.error("trasladarInventario:", err);
    return res.status(500).json({ message: "Error en traslado de inventario" });
  }
};
