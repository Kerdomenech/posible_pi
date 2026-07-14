import { pool } from "../config/db.js";

const SELECT_BASE = `
  SELECT a.*, pe.nombres AS nombres_estudiante, pe.apellidos AS apellidos_estudiante,
         pp.nombres AS nombres_psicologo, pp.apellidos AS apellidos_psicologo
  FROM anamnesis a
  JOIN personas pe ON a.numero_documento_estudiante = pe.numero_documento
  JOIN personas pp ON a.numero_documento_psicologo = pp.numero_documento
`;

export const getAnamnesis = async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_BASE} ORDER BY a.fecha DESC`);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener anamnesis", error: error.message });
  }
};

export const getAnamnesisById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`${SELECT_BASE} WHERE a.id_anamnesis = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Anamnesis no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener la anamnesis", error: error.message });
  }
};

export const createAnamnesis = async (req, res) => {
  try {
    const {
      fecha, motivo_consulta, antecedentes_personales, antecedentes_familiares,
      diagnostico, recomendaciones, seguimiento,
      numero_documento_psicologo, numero_documento_estudiante,
    } = req.body;
    if (!numero_documento_psicologo || !numero_documento_estudiante) {
      return res.status(400).json({
        message: "numero_documento_psicologo y numero_documento_estudiante son obligatorios",
      });
    }
    const result = await pool.query(
      `INSERT INTO anamnesis (fecha, motivo_consulta, antecedentes_personales, antecedentes_familiares, diagnostico, recomendaciones, seguimiento, numero_documento_psicologo, numero_documento_estudiante)
       VALUES (COALESCE($1, CURRENT_DATE), $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [fecha, motivo_consulta, antecedentes_personales, antecedentes_familiares, diagnostico, recomendaciones, seguimiento, numero_documento_psicologo, numero_documento_estudiante]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ message: "El estudiante o el psicólogo indicados no existen" });
    }
    res.status(500).json({ message: "Error al crear la anamnesis", error: error.message });
  }
};

export const updateAnamnesis = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      fecha, motivo_consulta, antecedentes_personales, antecedentes_familiares,
      diagnostico, recomendaciones, seguimiento,
    } = req.body;
    const result = await pool.query(
      `UPDATE anamnesis SET
         fecha = COALESCE($1, fecha),
         motivo_consulta = COALESCE($2, motivo_consulta),
         antecedentes_personales = COALESCE($3, antecedentes_personales),
         antecedentes_familiares = COALESCE($4, antecedentes_familiares),
         diagnostico = COALESCE($5, diagnostico),
         recomendaciones = COALESCE($6, recomendaciones),
         seguimiento = COALESCE($7, seguimiento)
       WHERE id_anamnesis = $8
       RETURNING *`,
      [fecha, motivo_consulta, antecedentes_personales, antecedentes_familiares, diagnostico, recomendaciones, seguimiento, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Anamnesis no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar la anamnesis", error: error.message });
  }
};

export const deleteAnamnesis = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM anamnesis WHERE id_anamnesis = $1 RETURNING id_anamnesis", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Anamnesis no encontrada" });
    }
    res.json({ message: "Anamnesis eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la anamnesis", error: error.message });
  }
};
