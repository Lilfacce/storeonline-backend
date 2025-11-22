import { pool } from "../database/db.js";

export const obtenerResumenDashboard = async (req, res) => {
  try {
    // Totales generales
    const [[productos]] = await pool.query("SELECT COUNT(*) AS total FROM productos");
    const [[cotizaciones]] = await pool.query("SELECT COUNT(*) AS total FROM cotizaciones");
    const [[ventas]] = await pool.query("SELECT COUNT(*) AS total, SUM(total) AS ingresos FROM ventas");

    // Ventas por sucursal
    const [ventasPorSucursal] = await pool.query(`
      SELECT s.nombre AS sucursal, SUM(v.total) AS total_ventas
      FROM ventas v
      INNER JOIN sucursales s ON v.id_sucursal = s.id
      GROUP BY s.id
    `);

    // Últimas ventas (opcional)
    const [ultimasVentas] = await pool.query(`
      SELECT v.id, s.nombre AS sucursal, v.total, v.fecha
      FROM ventas v
      INNER JOIN sucursales s ON v.id_sucursal = s.id
      ORDER BY v.fecha DESC
      LIMIT 5
    `);

    res.json({
      totales: {
        productos: productos.total,
        cotizaciones: cotizaciones.total,
        ventas: ventas.total,
        ingresos: ventas.ingresos || 0,
      },
      grafico: ventasPorSucursal,
      ultimasVentas,
    });
  } catch (err) {
    console.error("Error en obtenerResumenDashboard:", err);
    res.status(500).json({ message: "Error al obtener los datos del dashboard" });
  }
};
