import { pool } from "../config/db.js";

const SELECT_BASE = `
  SELECT pt.*, pe.nombres AS nombres_estudiante, pe.apellidos AS apellidos_estudiante,
         pf.nombres AS nombres_profesor, pf.apellidos AS apellidos_profesor
  FROM pretests pt
  JOIN personas pe ON pt.numero_documento_estudiante = pe.numero_documento
  JOIN personas pf ON pt.numero_documento_profesor = pf.numero_documento
`;

export const getPretests = async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_BASE} ORDER BY pt.fecha DESC`);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener pretests", error: error.message });
  }
};

export const getPretestById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`${SELECT_BASE} WHERE pt.id_pretest = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Pretest no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el pretest", error: error.message });
  }
};

// POST /pretests
// Un puntaje bajo (<70) genera automáticamente una alerta, tal como indica el DER (GENERA).
export const createPretest = async (req, res) => {
  const client = await pool.connect();
  try {
    const { fecha, puntaje, observaciones, numero_documento_estudiante, numero_documento_profesor, umbral_alerta } = req.body;
    if (puntaje === undefined || !numero_documento_estudiante || !numero_documento_profesor) {
      return res.status(400).json({
        message: "puntaje, numero_documento_estudiante y numero_documento_profesor son obligatorios",
      });
    }
    await client.query("BEGIN");
    const pretestResult = await client.query(
      `INSERT INTO pretests (fecha, puntaje, observaciones, numero_documento_estudiante, numero_documento_profesor)
       VALUES (COALESCE($1, CURRENT_DATE), $2, $3, $4, $5)
       RETURNING *`,
      [fecha, puntaje, observaciones || null, numero_documento_estudiante, numero_documento_profesor]
    );
    const pretest = pretestResult.rows[0];

    const limite = umbral_alerta ?? 70;
    let alerta = null;
    if (Number(puntaje) < Number(limite)) {
      const nivel = puntaje < 40 ? "Alto" : puntaje < 60 ? "Medio" : "Bajo";
      const alertaResult = await client.query(
        `INSERT INTO alertas (fecha, nivel_alerta, tipo_alerta, descripcion, estado, id_pretest, numero_documento_profesor)
         VALUES (CURRENT_DATE, $1, 'Riesgo emocional', 'Generada automáticamente por puntaje bajo en pretest', 'Nueva', $2, $3)
         RETURNING *`,
        [nivel, pretest.id_pretest, numero_documento_profesor]
      );
      alerta = alertaResult.rows[0];
    }

    await client.query("COMMIT");
    res.status(201).json({ ...pretest, alerta_generada: alerta });
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23503") {
      return res.status(400).json({ message: "El estudiante o el profesor indicados no existen" });
    }
    res.status(500).json({ message: "Error al crear el pretest", error: error.message });
  } finally {
    client.release();
  }
};

export const updatePretest = async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha, puntaje, observaciones } = req.body;
    const result = await pool.query(
      `UPDATE pretests SET
         fecha = COALESCE($1, fecha),
         puntaje = COALESCE($2, puntaje),
         observaciones = COALESCE($3, observaciones)
       WHERE id_pretest = $4
       RETURNING *`,
      [fecha, puntaje, observaciones, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Pretest no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el pretest", error: error.message });
  }
};

export const deletePretest = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM pretests WHERE id_pretest = $1 RETURNING id_pretest", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Pretest no encontrado" });
    }
    res.json({ message: "Pretest eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el pretest", error: error.message });
  }
};
