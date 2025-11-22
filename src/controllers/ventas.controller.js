// storeonline-backend/src/controllers/ventas.controller.js
import { pool } from "../database/db.js";
import { logAction } from "../utils/logger.js"; // 👈 Importa el logger

/**
 * Registrar una venta
 * body: { id_cliente, id_sucursal, productos: [{ id_producto, cantidad, precio }] }
 */
export const registrarVenta = async (req, res) => {
  const { id_cliente, id_sucursal, productos } = req.body;

  try {
    if (!id_sucursal || !productos?.length) {
      return res.status(400).json({ error: "Datos incompletos para registrar la venta" });
    }

    // calcular total
    let total = 0;
    for (const p of productos) total += p.precio * p.cantidad;

    // insertar la venta
    const [ventaResult] = await pool.query(
      "INSERT INTO ventas (id_cliente, id_sucursal, total) VALUES (?, ?, ?)",
      [id_cliente || null, id_sucursal, total]
    );

    const id_venta = ventaResult.insertId;

    // insertar los detalles y actualizar inventario
    for (const p of productos) {
      await pool.query(
        "INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio) VALUES (?, ?, ?, ?)",
        [id_venta, p.id_producto, p.cantidad, p.precio]
      );

      // descontar del inventario
      await pool.query(
        "UPDATE inventarios SET cantidad = cantidad - ? WHERE id_producto = ? AND id_sucursal = ?",
        [p.cantidad, p.id_producto, id_sucursal]
      );
    }

    // 🧾 Registrar acción en logs
    await logAction({
      req,
      user: req.user, // viene del middleware verifyToken
      accion: "CREATE",
      entidad: "venta",
      id_entidad: id_venta,
      id_sucursal,
      descripcion: `Se registró una nueva venta (#${id_venta}) con ${productos.length} productos por un total de Q${total.toFixed(2)}.`,
    });

    res.json({ message: "Venta registrada con éxito ✅", id_venta });
  } catch (err) {
    console.error("Error en registrarVenta:", err);
    res.status(500).json({ error: "Error al registrar la venta" });
  }
};

/**
 * Listar todas las ventas con detalles de productos
 */
export const listarVentasDetallado = async (req, res) => {
  try {
    const [ventas] = await pool.query(`
      SELECT 
        v.id AS id_venta,
        v.fecha,
        v.total,
        v.id_sucursal,
        s.nombre AS sucursal,
        v.id_cliente
      FROM ventas v
      LEFT JOIN sucursales s ON v.id_sucursal = s.id
      ORDER BY v.fecha DESC
    `);

    // Obtener los detalles de cada venta
    for (const venta of ventas) {
      const [detalles] = await pool.query(
        `
        SELECT 
          d.id AS id_detalle,
          d.id_producto,
          p.nombre AS producto,
          d.cantidad,
          d.precio
        FROM detalle_ventas d
        LEFT JOIN productos p ON d.id_producto = p.id
        WHERE d.id_venta = ?
        `,
        [venta.id_venta]
      );
      venta.detalles = detalles;
    }

    res.json(ventas);
  } catch (err) {
    console.error("listarVentasDetallado:", err);
    res.status(500).json({ error: "Error al listar las ventas" });
  }
};

/**
 * Eliminar una venta (con logs)
 */
export const eliminarVenta = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener datos para registrar en el log
    const [[venta]] = await pool.query(
      "SELECT id_sucursal, total FROM ventas WHERE id = ?",
      [id]
    );

    if (!venta) {
      return res.status(404).json({ error: "Venta no encontrada" });
    }

    // Eliminar detalles primero
    await pool.query("DELETE FROM detalle_ventas WHERE id_venta = ?", [id]);

    // Eliminar venta
    await pool.query("DELETE FROM ventas WHERE id = ?", [id]);

    // Registrar acción en logs
    await logAction({
      req,
      user: req.user,
      accion: "DELETE",
      entidad: "venta",
      id_entidad: id,
      id_sucursal: venta.id_sucursal,
      descripcion: `Se eliminó la venta #${id} con total Q${venta.total.toFixed(2)}.`,
    });

    res.json({ message: "Venta eliminada correctamente 🗑️" });
  } catch (err) {
    console.error("Error en eliminarVenta:", err);
    res.status(500).json({ error: "Error al eliminar la venta" });
  }
};
