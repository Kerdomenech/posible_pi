import { pool } from "../config/db.js";

const SELECT_BASE = `
  SELECT r.*, t.nombre_test, t.area, p.nombres AS nombres_estudiante, p.apellidos AS apellidos_estudiante
  FROM resultados_test r
  JOIN tests_psicologicos t ON r.id_test = t.id_test
  JOIN personas p ON r.numero_documento_estudiante = p.numero_documento
`;

export const getTestResults = async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_BASE} ORDER BY r.fecha DESC`);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener resultados de test", error: error.message });
  }
};

export const getTestResultById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`${SELECT_BASE} WHERE r.id_resultado_test = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Resultado de test no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el resultado", error: error.message });
  }
};

// Verifica que el estudiante tenga una habilitación de test ACTIVA
const tieneHabilitacionActiva = async (numero_documento_estudiante) => {
  const result = await pool.query(
    `SELECT 1 FROM habilitaciones_test WHERE numero_documento_estudiante = $1 AND estado = 'Activa' LIMIT 1`,
    [numero_documento_estudiante]
  );
  return result.rows.length > 0;
};

export const createTestResult = async (req, res) => {
  try {
    const { fecha, puntaje, nivel, observaciones, id_test, numero_documento_estudiante } = req.body;
    if (puntaje === undefined || !nivel || !id_test || !numero_documento_estudiante) {
      return res.status(400).json({
        message: "puntaje, nivel, id_test y numero_documento_estudiante son obligatorios",
      });
    }
    const habilitado = await tieneHabilitacionActiva(numero_documento_estudiante);
    if (!habilitado) {
      return res.status(403).json({ message: "El estudiante no cuenta con una habilitación de test activa" });
    }
    const result = await pool.query(
      `INSERT INTO resultados_test (fecha, puntaje, nivel, observaciones, id_test, numero_documento_estudiante)
       VALUES (COALESCE($1, CURRENT_DATE), $2, $3, $4, $5, $6)
       RETURNING *`,
      [fecha, puntaje, nivel, observaciones || null, id_test, numero_documento_estudiante]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ message: "El test o el estudiante indicados no existen" });
    }
    res.status(500).json({ message: "Error al crear el resultado", error: error.message });
  }
};

export const updateTestResult = async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha, puntaje, nivel, observaciones } = req.body;
    const result = await pool.query(
      `UPDATE resultados_test SET
         fecha = COALESCE($1, fecha),
         puntaje = COALESCE($2, puntaje),
         nivel = COALESCE($3, nivel),
         observaciones = COALESCE($4, observaciones)
       WHERE id_resultado_test = $5
       RETURNING *`,
      [fecha, puntaje, nivel, observaciones, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Resultado de test no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el resultado", error: error.message });
  }
};

export const deleteTestResult = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM resultados_test WHERE id_resultado_test = $1 RETURNING id_resultado_test", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Resultado de test no encontrado" });
    }
    res.json({ message: "Resultado eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el resultado", error: error.message });
  }
};
