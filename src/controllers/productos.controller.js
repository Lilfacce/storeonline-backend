import { pool } from "../database/db.js";

export const getProductos = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM productos");
  res.json(rows);
};

export const addProducto = async (req, res) => {
  const { nombre, descripcion, precio, imagen } = req.body;
  await pool.query(
    "INSERT INTO productos (nombre, descripcion, precio, imagen) VALUES (?, ?, ?, ?)",
    [nombre, descripcion, precio, imagen]
  );
  res.json({ message: "Producto agregado con éxito" });
};
