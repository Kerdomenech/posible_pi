import { pool } from "../config/db.js";

const SELECT_BASE = `
  SELECT al.*, pt.puntaje AS puntaje_pretest, pt.numero_documento_estudiante,
         pe.nombres AS nombres_estudiante, pe.apellidos AS apellidos_estudiante,
         pf.nombres AS nombres_profesor, pf.apellidos AS apellidos_profesor
  FROM alertas al
  JOIN pretests pt ON al.id_pretest = pt.id_pretest
  JOIN personas pe ON pt.numero_documento_estudiante = pe.numero_documento
  LEFT JOIN personas pf ON al.numero_documento_profesor = pf.numero_documento
`;

// GET /alerts
export const getAlerts = async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_BASE} ORDER BY al.fecha DESC`);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener alertas", error: error.message });
  }
};

// GET /alerts/:id
export const getAlertById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`${SELECT_BASE} WHERE al.id_alerta = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Alerta no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener la alerta", error: error.message });
  }
};

// POST /alerts (normalmente se crea automáticamente al registrar un pretest, ver pretestsController)
export const createAlert = async (req, res) => {
  try {
    const { fecha, nivel_alerta, tipo_alerta, descripcion, estado, id_pretest, numero_documento_profesor } = req.body;
    if (!nivel_alerta || !id_pretest) {
      return res.status(400).json({ message: "nivel_alerta e id_pretest son obligatorios" });
    }
    const result = await pool.query(
      `INSERT INTO alertas (fecha, nivel_alerta, tipo_alerta, descripcion, estado, id_pretest, numero_documento_profesor)
       VALUES (COALESCE($1, CURRENT_DATE), $2, $3, $4, COALESCE($5, 'Nueva'), $6, $7)
       RETURNING *`,
      [fecha, nivel_alerta, tipo_alerta || null, descripcion || null, estado, id_pretest, numero_documento_profesor || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ message: "El pretest o el profesor indicados no existen" });
    }
    res.status(500).json({ message: "Error al crear la alerta", error: error.message });
  }
};

// PUT /alerts/:id
export const updateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { nivel_alerta, tipo_alerta, descripcion, estado } = req.body;
    const result = await pool.query(
      `UPDATE alertas SET
         nivel_alerta = COALESCE($1, nivel_alerta),
         tipo_alerta = COALESCE($2, tipo_alerta),
         descripcion = COALESCE($3, descripcion),
         estado = COALESCE($4, estado)
       WHERE id_alerta = $5
       RETURNING *`,
      [nivel_alerta, tipo_alerta, descripcion, estado, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Alerta no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar la alerta", error: error.message });
  }
};

// DELETE /alerts/:id
export const deleteAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM alertas WHERE id_alerta = $1 RETURNING id_alerta", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Alerta no encontrada" });
    }
    res.json({ message: "Alerta eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la alerta", error: error.message });
  }
};

// ------------------------------------------------------------
// Métricas para los dashboards
// ------------------------------------------------------------

// GET /alerts/stats/admin
export const getAdminStats = async (req, res) => {
  try {
    const totalEstudiantes = await pool.query("SELECT COUNT(*) AS total_estudiantes FROM estudiantes");
    const alertasCriticas = await pool.query(
      "SELECT COUNT(*) AS alertas_criticas FROM alertas WHERE nivel_alerta = 'Alto'"
    );
    const porLocalidad = await pool.query(
      `SELECT l.nombre_localidad, COUNT(al.id_alerta) AS total_alertas
       FROM localidades l
       JOIN instituciones i ON i.id_localidad = l.id_localidad
       JOIN cursos c ON c.id_institucion = i.id_institucion
       JOIN estudiantes e ON e.id_curso = c.id_curso
       JOIN pretests pt ON pt.numero_documento_estudiante = e.numero_documento
       JOIN alertas al ON al.id_pretest = pt.id_pretest
       GROUP BY l.nombre_localidad
       ORDER BY total_alertas DESC`
    );
    res.json({
      total_estudiantes: totalEstudiantes.rows[0].total_estudiantes,
      alertas_criticas: alertasCriticas.rows[0].alertas_criticas,
      por_localidad: porLocalidad.rows,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al obtener estadísticas", error: error.message });
  }
};

// GET /alerts/stats/teacher
export const getTeacherStats = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pe.nombres AS nombre_estudiante, pe.apellidos AS apellido_estudiante, c.nombre_curso,
              al.nivel_alerta AS estado_emocional, al.fecha AS ultimo_test
       FROM estudiantes e
       JOIN personas pe ON e.numero_documento = pe.numero_documento
       LEFT JOIN cursos c ON e.id_curso = c.id_curso
       LEFT JOIN pretests pt ON pt.numero_documento_estudiante = e.numero_documento
       LEFT JOIN alertas al ON al.id_pretest = pt.id_pretest
       ORDER BY al.fecha DESC NULLS LAST`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el listado del profesor", error: error.message });
  }
};
