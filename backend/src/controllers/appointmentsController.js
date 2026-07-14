import { pool } from "../config/db.js";

const SELECT_BASE = `
  SELECT c.*, pe.nombres AS nombres_estudiante, pe.apellidos AS apellidos_estudiante,
         pp.nombres AS nombres_psicologo, pp.apellidos AS apellidos_psicologo
  FROM citas_psicologicas c
  JOIN personas pe ON c.numero_documento_estudiante = pe.numero_documento
  JOIN personas pp ON c.numero_documento_psicologo = pp.numero_documento
`;

export const getAppointments = async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_BASE} ORDER BY c.fecha DESC, c.hora DESC`);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener citas", error: error.message });
  }
};

export const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`${SELECT_BASE} WHERE c.id_cita = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Cita no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener la cita", error: error.message });
  }
};

// Verifica que el estudiante tenga una habilitación de cita ACTIVA antes de crear la cita
const tieneHabilitacionActiva = async (numero_documento_estudiante) => {
  const result = await pool.query(
    `SELECT 1 FROM habilitaciones_cita WHERE numero_documento_estudiante = $1 AND estado = 'Activa' LIMIT 1`,
    [numero_documento_estudiante]
  );
  return result.rows.length > 0;
};

export const createAppointment = async (req, res) => {
  try {
    const { fecha, hora, motivo, estado, numero_documento_estudiante, numero_documento_psicologo } = req.body;
    if (!fecha || !hora || !numero_documento_estudiante || !numero_documento_psicologo) {
      return res.status(400).json({
        message: "fecha, hora, numero_documento_estudiante y numero_documento_psicologo son obligatorios",
      });
    }
    const habilitado = await tieneHabilitacionActiva(numero_documento_estudiante);
    if (!habilitado) {
      return res.status(403).json({ message: "El estudiante no cuenta con una habilitación de cita activa" });
    }
    const result = await pool.query(
      `INSERT INTO citas_psicologicas (fecha, hora, motivo, estado, numero_documento_estudiante, numero_documento_psicologo)
       VALUES ($1, $2, $3, COALESCE($4, 'Pendiente'), $5, $6)
       RETURNING *`,
      [fecha, hora, motivo || null, estado, numero_documento_estudiante, numero_documento_psicologo]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ message: "El estudiante o el psicólogo indicados no existen" });
    }
    res.status(500).json({ message: "Error al crear la cita", error: error.message });
  }
};

export const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha, hora, motivo, estado } = req.body;
    const result = await pool.query(
      `UPDATE citas_psicologicas SET
         fecha = COALESCE($1, fecha),
         hora = COALESCE($2, hora),
         motivo = COALESCE($3, motivo),
         estado = COALESCE($4, estado)
       WHERE id_cita = $5
       RETURNING *`,
      [fecha, hora, motivo, estado, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Cita no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar la cita", error: error.message });
  }
};

export const deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM citas_psicologicas WHERE id_cita = $1 RETURNING id_cita", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Cita no encontrada" });
    }
    res.json({ message: "Cita eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la cita", error: error.message });
  }
};
