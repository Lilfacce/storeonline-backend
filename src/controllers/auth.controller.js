import { pool } from "../database/db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config();

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("🟢 Intentando login con:", email, password);

    if (!email || !password)
      return res.status(400).json({ message: "Email y contraseña requeridos" });

    // Buscar usuario por correo electrónico
    const [rows] = await pool.query("SELECT * FROM usuarios WHERE email = ?", [email]);

    if (!rows.length) {
      console.log("❌ Usuario no encontrado:", email);
      return res.status(401).json({ message: "Usuario no encontrado" });
    }

    const user = rows[0];
    console.log("✅ Usuario encontrado:", user.email);

    // Comparar contraseña con bcrypt
    const match = await bcrypt.compare(password, user.password);
    console.log("🔍 Comparando contraseña...", { ingresada: password, hash: user.password });

    if (!match) {
      console.log("❌ Contraseña incorrecta para:", email);
      return res.status(401).json({ message: "Contraseña incorrecta" });
    }

    // Crear token JWT
    const payload = {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || "default_secret", {
      expiresIn: "12h",
    });

    console.log("✅ Login exitoso para:", email);

    res.json({
      message: "Login exitoso",
      token,
      usuario: payload,
    });
  } catch (err) {
    console.error("❌ Error en login:", err);
    res.status(500).json({ message: "Error interno en el servidor" });
  }
};
