import { pool } from "../config/db.js";

const SELECT_BASE = `
  SELECT p.numero_documento, p.tipo_documento, p.nombres, p.apellidos,
         p.correo_electronico AS correo, p.telefono
  FROM administradores a
  JOIN personas p ON a.numero_documento = p.numero_documento
`;

export const getAdministrators = async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_BASE} ORDER BY p.numero_documento`);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener administradores", error: error.message });
  }
};

export const getAdministratorById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`${SELECT_BASE} WHERE p.numero_documento = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Administrador no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el administrador", error: error.message });
  }
};

export const createAdministrator = async (req, res) => {
  const client = await pool.connect();
  try {
    const { numero_documento, tipo_documento, nombres, apellidos, correo, telefono } = req.body;
    if (!numero_documento || !tipo_documento || !nombres || !apellidos) {
      return res.status(400).json({ message: "numero_documento, tipo_documento, nombres y apellidos son obligatorios" });
    }
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO personas (numero_documento, tipo_documento, nombres, apellidos, telefono, correo_electronico)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (numero_documento) DO UPDATE SET
         nombres = EXCLUDED.nombres, apellidos = EXCLUDED.apellidos,
         telefono = EXCLUDED.telefono, correo_electronico = EXCLUDED.correo_electronico`,
      [numero_documento, tipo_documento, nombres, apellidos, telefono || null, correo || null]
    );
    const result = await client.query(
      `INSERT INTO administradores (numero_documento) VALUES ($1) RETURNING *`,
      [numero_documento]
    );
    await client.query("COMMIT");
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505") return res.status(409).json({ message: "Ese administrador ya está registrado" });
    res.status(500).json({ message: "Error al crear el administrador", error: error.message });
  } finally {
    client.release();
  }
};

export const deleteAdministrator = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM personas WHERE numero_documento = $1 RETURNING numero_documento", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Administrador no encontrado" });
    }
    res.json({ message: "Administrador eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el administrador", error: error.message });
  }
};
