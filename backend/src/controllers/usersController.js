import { pool } from "../config/db.js";

// GET /users
export const getUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id_usuario, u.numero_documento, u.correo, u.rol, u.id_institucion,
              p.nombres, p.apellidos
       FROM usuarios u
       LEFT JOIN personas p ON u.numero_documento = p.numero_documento
       ORDER BY u.id_usuario`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener usuarios", error: error.message });
  }
};

// GET /users/:id
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT u.id_usuario, u.numero_documento, u.correo, u.rol, u.id_institucion,
              p.nombres, p.apellidos
       FROM usuarios u
       LEFT JOIN personas p ON u.numero_documento = p.numero_documento
       WHERE u.id_usuario = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el usuario", error: error.message });
  }
};

// POST /users
export const createUser = async (req, res) => {
  try {
    const { numero_documento, correo, contrasena, rol, id_institucion } = req.body;
    if (!correo || !contrasena || !rol) {
      return res.status(400).json({ message: "correo, contrasena y rol son obligatorios" });
    }
    if (!["administrador", "profesor", "psicologo"].includes(rol)) {
      return res.status(400).json({ message: "rol debe ser administrador, profesor o psicologo" });
    }
    const result = await pool.query(
      `INSERT INTO usuarios (numero_documento, correo, contrasena, rol, id_institucion)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id_usuario, numero_documento, correo, rol, id_institucion`,
      [numero_documento || null, correo, contrasena, rol, id_institucion || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Ese correo ya está registrado" });
    }
    if (error.code === "23503") {
      return res.status(400).json({ message: "El número de documento o la institución indicados no existen" });
    }
    res.status(500).json({ message: "Error al crear el usuario", error: error.message });
  }
};

// PUT /users/:id
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { correo, rol, id_institucion, numero_documento } = req.body;
    const result = await pool.query(
      `UPDATE usuarios
       SET correo = COALESCE($1, correo),
           rol = COALESCE($2, rol),
           id_institucion = COALESCE($3, id_institucion),
           numero_documento = COALESCE($4, numero_documento)
       WHERE id_usuario = $5
       RETURNING id_usuario, numero_documento, correo, rol, id_institucion`,
      [correo, rol, id_institucion, numero_documento, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el usuario", error: error.message });
  }
};

// DELETE /users/:id
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM usuarios WHERE id_usuario = $1 RETURNING id_usuario", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.json({ message: "Usuario eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el usuario", error: error.message });
  }
};

// POST /users/login
export const login = async (req, res) => {
  try {
    const { correo, contrasena } = req.body;
    if (!correo || !contrasena) {
      return res.status(400).json({ message: "correo y contrasena son obligatorios" });
    }
    const result = await pool.query(
      `SELECT u.id_usuario, u.numero_documento, u.correo, u.rol, u.id_institucion, u.contrasena,
              p.nombres, p.apellidos
       FROM usuarios u
       LEFT JOIN personas p ON u.numero_documento = p.numero_documento
       WHERE u.correo = $1`,
      [correo]
    );
    if (result.rows.length === 0 || result.rows[0].contrasena !== contrasena) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }
    const { contrasena: _omit, ...user } = result.rows[0];
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Error al iniciar sesión", error: error.message });
  }
};
