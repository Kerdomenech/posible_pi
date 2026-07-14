import { pool } from "../config/db.js";

const SELECT_BASE = `
  SELECT p.numero_documento, p.tipo_documento, p.nombres, p.apellidos,
         p.correo_electronico AS correo, p.telefono, ps.tarjeta_profesional
  FROM psicologos ps
  JOIN personas p ON ps.numero_documento = p.numero_documento
`;

export const getPsychologists = async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_BASE} ORDER BY p.numero_documento`);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener psicólogos", error: error.message });
  }
};

export const getPsychologistById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`${SELECT_BASE} WHERE p.numero_documento = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Psicólogo no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el psicólogo", error: error.message });
  }
};

export const createPsychologist = async (req, res) => {
  const client = await pool.connect();
  try {
    const { numero_documento, tipo_documento, nombres, apellidos, correo, telefono, tarjeta_profesional } = req.body;
    if (!numero_documento || !tipo_documento || !nombres || !apellidos || !tarjeta_profesional) {
      return res.status(400).json({
        message: "numero_documento, tipo_documento, nombres, apellidos y tarjeta_profesional son obligatorios",
      });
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
      `INSERT INTO psicologos (numero_documento, tarjeta_profesional) VALUES ($1,$2) RETURNING *`,
      [numero_documento, tarjeta_profesional]
    );
    await client.query("COMMIT");
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505") return res.status(409).json({ message: "Ese psicólogo ya está registrado" });
    res.status(500).json({ message: "Error al crear el psicólogo", error: error.message });
  } finally {
    client.release();
  }
};

export const updatePsychologist = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { nombres, apellidos, correo, telefono, tarjeta_profesional } = req.body;
    await client.query("BEGIN");
    await client.query(
      `UPDATE personas SET
         nombres = COALESCE($1, nombres), apellidos = COALESCE($2, apellidos),
         telefono = COALESCE($3, telefono), correo_electronico = COALESCE($4, correo_electronico)
       WHERE numero_documento = $5`,
      [nombres, apellidos, telefono, correo, id]
    );
    const result = await client.query(
      `UPDATE psicologos SET tarjeta_profesional = COALESCE($1, tarjeta_profesional)
       WHERE numero_documento = $2 RETURNING *`,
      [tarjeta_profesional, id]
    );
    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Psicólogo no encontrado" });
    }
    await client.query("COMMIT");
    res.json(result.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(500).json({ message: "Error al actualizar el psicólogo", error: error.message });
  } finally {
    client.release();
  }
};

export const deletePsychologist = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM personas WHERE numero_documento = $1 RETURNING numero_documento", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Psicólogo no encontrado" });
    }
    res.json({ message: "Psicólogo eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el psicólogo", error: error.message });
  }
};
