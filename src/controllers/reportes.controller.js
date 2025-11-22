import { pool } from "../database/db.js";

// 📊 1️⃣ Reporte general de ventas por sucursal
export const obtenerReportes = async (req, res) => {
  try {
    const [ventasPorSucursal] = await pool.query(`
      SELECT 
        s.nombre AS sucursal,
        COUNT(v.id) AS cantidad_ventas,
        COALESCE(SUM(v.total), 0) AS total_ventas
      FROM ventas v
      INNER JOIN sucursales s ON v.id_sucursal = s.id
      GROUP BY s.id
      ORDER BY total_ventas DESC;
    `);

    const [totales] = await pool.query(`
      SELECT 
        COUNT(*) AS total_ventas, 
        COALESCE(SUM(total), 0) AS total_ingresos 
      FROM ventas;
    `);

    res.json({
      resumen: totales[0],
      detalle: ventasPorSucursal,
    });
  } catch (err) {
    console.error("❌ Error al generar reportes generales:", err);
    res.status(500).json({ error: "Error al generar los reportes" });
  }
};

// 📈 2️⃣ Productos más vendidos por mes, por sucursal y general
export const productosMasVendidos = async (req, res) => {
  try {
    const { sucursalId } = req.query;
    const filtroSucursal = sucursalId ? "WHERE v.id_sucursal = ?" : "";

    const [rows] = await pool.query(
      `
      SELECT 
        p.nombre AS producto,
        MONTH(v.fecha) AS mes,
        s.nombre AS sucursal,
        SUM(dv.cantidad) AS cantidad
      FROM detalle_ventas dv
      JOIN productos p ON dv.id_producto = p.id
      JOIN ventas v ON dv.id_venta = v.id
      JOIN sucursales s ON v.id_sucursal = s.id
      ${filtroSucursal}
      GROUP BY p.id, mes, s.id
      ORDER BY mes ASC, cantidad DESC;
      `,
      sucursalId ? [sucursalId] : []
    );

    res.json(rows);
  } catch (err) {
    console.error("❌ Error al generar reporte de productos más vendidos:", err);
    res.status(500).json({ message: "Error al generar el reporte" });
  }
};

// 👥 3️⃣ Clientes frecuentes (por sucursal y general)
export const clientesFrecuentes = async (req, res) => {
  try {
    const { sucursalId } = req.query;
    const filtroSucursal = sucursalId ? "WHERE v.id_sucursal = ?" : "";

    const [rows] = await pool.query(
      `
      SELECT 
        c.nombre AS cliente,
        s.nombre AS sucursal,
        COUNT(v.id) AS compras
      FROM ventas v
      JOIN clientes c ON v.id_cliente = c.id
      JOIN sucursales s ON v.id_sucursal = s.id
      ${filtroSucursal}
      GROUP BY c.id, s.id
      HAVING compras > 1
      ORDER BY compras DESC;
      `,
      sucursalId ? [sucursalId] : []
    );

    res.json(rows);
  } catch (err) {
    console.error("❌ Error al generar reporte de clientes frecuentes:", err);
    res.status(500).json({ message: "Error al generar el reporte" });
  }
};

// 💰 4️⃣ Compras por rango de fecha
export const comprasPorFecha = async (req, res) => {
  try {
    const { inicio, fin } = req.query;
    if (!inicio || !fin)
      return res.status(400).json({ message: "Debe enviar rango de fechas (inicio, fin)" });

    const [rows] = await pool.query(
      `
      SELECT 
        v.id AS id_venta,
        c.nombre AS cliente,
        s.nombre AS sucursal,
        v.fecha,
        SUM(dv.cantidad * p.precio) AS total
      FROM ventas v
      JOIN detalle_ventas dv ON v.id = dv.id_venta
      JOIN productos p ON dv.id_producto = p.id
      JOIN clientes c ON v.id_cliente = c.id
      JOIN sucursales s ON v.id_sucursal = s.id
      WHERE v.fecha BETWEEN ? AND ?
      GROUP BY v.id
      ORDER BY v.fecha DESC;
      `,
      [inicio, fin]
    );

    res.json(rows);
  } catch (err) {
    console.error("❌ Error al generar reporte de compras por fecha:", err);
    res.status(500).json({ message: "Error al generar el reporte" });
  }
};

// 🏆 5️⃣ Top 100 de productos más vendidos
export const topProductosVendidos = async (req, res) => {
  try {
    const { sucursalId } = req.query;
    const filtroSucursal = sucursalId ? "WHERE v.id_sucursal = ?" : "";

    const [rows] = await pool.query(
      `
      SELECT 
        p.id AS id_producto,
        p.nombre AS producto,
        s.nombre AS sucursal,
        SUM(dv.cantidad) AS cantidad_vendida,
        SUM(dv.cantidad * dv.precio) AS total_vendido
      FROM detalle_ventas dv
      JOIN ventas v ON dv.id_venta = v.id
      JOIN productos p ON dv.id_producto = p.id
      JOIN sucursales s ON v.id_sucursal = s.id
      ${filtroSucursal}
      GROUP BY p.id, s.id
      ORDER BY cantidad_vendida DESC
      LIMIT 100;
      `,
      sucursalId ? [sucursalId] : []
    );

    res.json(rows);
  } catch (err) {
    console.error("❌ Error al generar Top 100 productos más vendidos:", err);
    res.status(500).json({ message: "Error al generar el reporte de top productos" });
  }
};

// ⚠️ 6️⃣ Top 20 productos con existencia menor a 10 unidades
export const productosConBajoStock = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        p.id AS id_producto,
        p.nombre AS producto,
        s.nombre AS sucursal,
        i.cantidad AS existencia
      FROM inventarios i
      JOIN productos p ON i.id_producto = p.id
      JOIN sucursales s ON i.id_sucursal = s.id
      WHERE i.cantidad < 10
      ORDER BY i.cantidad ASC
      LIMIT 20;
    `);

    res.json(rows);
  } catch (err) {
    console.error("❌ Error al generar reporte de bajo stock:", err);
    res.status(500).json({ message: "Error al generar reporte de bajo stock" });
  }
};
