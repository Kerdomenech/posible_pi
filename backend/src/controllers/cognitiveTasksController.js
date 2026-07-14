import { pool } from "../config/db.js";

const SELECT_BASE = `
  SELECT t.*, p.nombres AS nombres_estudiante, p.apellidos AS apellidos_estudiante
  FROM tareas_cognitivas t
  JOIN personas p ON t.numero_documento_estudiante = p.numero_documento
`;

export const getCognitiveTasks = async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_BASE} ORDER BY t.fecha_inicio DESC`);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener tareas cognitivas", error: error.message });
  }
};

export const getCognitiveTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`${SELECT_BASE} WHERE t.id_tarea = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tarea cognitiva no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener la tarea", error: error.message });
  }
};

export const createCognitiveTask = async (req, res) => {
  try {
    const { descripcion, fecha_inicio, fecha_fin, estado, id_anamnesis, numero_documento_estudiante } = req.body;
    if (!descripcion || !numero_documento_estudiante) {
      return res.status(400).json({ message: "descripcion y numero_documento_estudiante son obligatorios" });
    }
    const result = await pool.query(
      `INSERT INTO tareas_cognitivas (descripcion, fecha_inicio, fecha_fin, estado, id_anamnesis, numero_documento_estudiante)
       VALUES ($1, COALESCE($2, CURRENT_DATE), $3, COALESCE($4, 'Asignada'), $5, $6)
       RETURNING *`,
      [descripcion, fecha_inicio, fecha_fin || null, estado, id_anamnesis || null, numero_documento_estudiante]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ message: "El estudiante o la anamnesis indicados no existen" });
    }
    res.status(500).json({ message: "Error al crear la tarea", error: error.message });
  }
};

export const updateCognitiveTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { descripcion, fecha_inicio, fecha_fin, estado } = req.body;
    const result = await pool.query(
      `UPDATE tareas_cognitivas SET
         descripcion = COALESCE($1, descripcion),
         fecha_inicio = COALESCE($2, fecha_inicio),
         fecha_fin = COALESCE($3, fecha_fin),
         estado = COALESCE($4, estado)
       WHERE id_tarea = $5
       RETURNING *`,
      [descripcion, fecha_inicio, fecha_fin, estado, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tarea cognitiva no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar la tarea", error: error.message });
  }
};

export const deleteCognitiveTask = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM tareas_cognitivas WHERE id_tarea = $1 RETURNING id_tarea", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tarea cognitiva no encontrada" });
    }
    res.json({ message: "Tarea eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la tarea", error: error.message });
  }
};
