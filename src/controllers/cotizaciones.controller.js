import { pool } from "../database/db.js";

/**
 * 📋 Listar cotizaciones (modo administrador)
 */
export const listarCotizaciones = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        c.*, 
        s.nombre AS sucursal,
        cl.nombre AS cliente,
        cl.correo AS email
      FROM cotizaciones c
      LEFT JOIN sucursales s ON s.id = c.id_sucursal
      LEFT JOIN clientes cl ON cl.id = c.id_cliente
      ORDER BY c.fecha DESC;
    `);
    res.json(rows);
  } catch (err) {
    console.error("listarCotizaciones:", err);
    res.status(500).json({ message: "Error al listar cotizaciones" });
  }
};

/**
 * 📄 Obtener una cotización con detalle
 */
export const obtenerCotizacion = async (req, res) => {
  const { id } = req.params;
  try {
    const [cotRows] = await pool.query("SELECT * FROM cotizaciones WHERE id = ?", [id]);
    if (!cotRows.length)
      return res.status(404).json({ message: "Cotización no encontrada" });

    const [detRows] = await pool.query(
      `SELECT d.*, p.nombre AS producto
       FROM detalle_cotizacion d
       LEFT JOIN productos p ON p.id = d.id_producto
       WHERE d.id_cotizacion = ?`,
      [id]
    );

    res.json({ ...cotRows[0], detalle: detRows });
  } catch (err) {
    console.error("obtenerCotizacion:", err);
    res.status(500).json({ message: "Error al obtener cotización" });
  }
};

/**
 * 🧾 Crear cotización interna (desde panel admin)
 */
export const crearCotizacion = async (req, res) => {
  const { id_cliente, id_sucursal, productos } = req.body;

  try {
    if (!id_sucursal || !productos || productos.length === 0)
      return res.status(400).json({ message: "Datos incompletos para crear cotización" });

    // Calcular total
    const total = productos.reduce((acc, p) => acc + p.precio * p.cantidad, 0);

    // Insertar cabecera
    const [result] = await pool.query(
      "INSERT INTO cotizaciones (id_cliente, id_sucursal, total) VALUES (?, ?, ?)",
      [id_cliente || null, id_sucursal, total]
    );

    const id_cotizacion = result.insertId;

    // Insertar detalle (no afecta inventario)
    for (const p of productos) {
      await pool.query(
        "INSERT INTO detalle_cotizacion (id_cotizacion, id_producto, cantidad, precio) VALUES (?, ?, ?, ?)",
        [id_cotizacion, p.id_producto, p.cantidad, p.precio]
      );
    }

    res.status(201).json({ message: "Cotización registrada correctamente ✅", id_cotizacion });
  } catch (err) {
    console.error("crearCotizacion:", err);
    res.status(500).json({ message: "Error al crear cotización" });
  }
};

/**
 * 🧾 Crear cotización pública (desde cliente)
 * body: { cliente: {nombre, correo}, id_sucursal, productos: [{id_producto, cantidad}] }
 */
export const crearCotizacionPublica = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { cliente, id_sucursal, productos } = req.body;

    if (!cliente?.correo || !productos?.length || !id_sucursal) {
      conn.release();
      return res.status(400).json({ message: "Datos incompletos para cotización" });
    }

    await conn.beginTransaction();

    // 1️⃣ Buscar o crear cliente
    const [exist] = await conn.query("SELECT id FROM clientes WHERE correo = ?", [cliente.correo]);
    let id_cliente;
    if (exist.length > 0) {
      id_cliente = exist[0].id;
    } else {
      const [nuevo] = await conn.query(
        "INSERT INTO clientes (nombre, correo) VALUES (?, ?)",
        [cliente.nombre || "Cliente", cliente.correo]
      );
      id_cliente = nuevo.insertId;
    }

    // 2️⃣ Crear cotización
    const [cot] = await conn.query(
      "INSERT INTO cotizaciones (id_cliente, id_sucursal, total) VALUES (?, ?, 0)",
      [id_cliente, id_sucursal]
    );

    const id_cotizacion = cot.insertId;
    let total = 0;

    // 3️⃣ Insertar detalle (sin afectar inventario)
    for (const p of productos) {
      const [[info]] = await conn.query("SELECT precio FROM productos WHERE id = ?", [p.id_producto]);
      const precio = info?.precio || 0;
      total += precio * p.cantidad;

      await conn.query(
        "INSERT INTO detalle_cotizacion (id_cotizacion, id_producto, cantidad, precio) VALUES (?, ?, ?, ?)",
        [id_cotizacion, p.id_producto, p.cantidad, precio]
      );
    }

    // 4️⃣ Actualizar total
    await conn.query("UPDATE cotizaciones SET total = ? WHERE id = ?", [total, id_cotizacion]);

    await conn.commit();
    conn.release();

    res.json({ message: "Cotización enviada correctamente ✅", id_cotizacion, total });
  } catch (err) {
    try { await conn.rollback(); } catch {}
    conn.release();
    console.error("crearCotizacionPublica:", err);
    res.status(500).json({ message: "Error al registrar la cotización pública" });
  }
};

/**
 * 🗑️ Eliminar cotización y detalle
 */
export const eliminarCotizacion = async (req, res) => {
  const { id } = req.params;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query("DELETE FROM detalle_cotizacion WHERE id_cotizacion = ?", [id]);
    const [result] = await conn.query("DELETE FROM cotizaciones WHERE id = ?", [id]);

    await conn.commit();
    conn.release();

    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Cotización no encontrada" });

    res.json({ message: "Cotización eliminada correctamente ✅" });
  } catch (err) {
    await conn.rollback();
    conn.release();
    console.error("eliminarCotizacion:", err);
    res.status(500).json({ message: "Error al eliminar cotización" });
  }
};

/**
 * 📦 Productos con precio y existencia (para público)
 */
export const productosDisponibles = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        p.id,
        p.nombre,
        p.precio AS precio,
        COALESCE(SUM(i.cantidad), 0) AS existencias
      FROM productos p
      LEFT JOIN inventarios i ON i.id_producto = p.id
      GROUP BY p.id;
    `);
    res.json(rows);
  } catch (err) {
    console.error("productosDisponibles:", err);
    res.status(500).json({ message: "Error al listar productos" });
  }
};
