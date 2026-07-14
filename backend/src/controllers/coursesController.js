import { pool } from "../config/db.js";

// GET /courses
export const getCourses = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, i.nombre_institucion
       FROM cursos c
       JOIN instituciones i ON c.id_institucion = i.id_institucion
       ORDER BY c.id_curso`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener cursos", error: error.message });
  }
};

// GET /courses/:id
export const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT c.*, i.nombre_institucion
       FROM cursos c
       JOIN instituciones i ON c.id_institucion = i.id_institucion
       WHERE c.id_curso = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Curso no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el curso", error: error.message });
  }
};

// POST /courses
export const createCourse = async (req, res) => {
  try {
    const { nombre_curso, grado, jornada, anio_lectivo, id_institucion } = req.body;
    if (!nombre_curso || !grado || !jornada || !anio_lectivo || !id_institucion) {
      return res.status(400).json({
        message: "nombre_curso, grado, jornada, anio_lectivo e id_institucion son obligatorios",
      });
    }
    const result = await pool.query(
      `INSERT INTO cursos (nombre_curso, grado, jornada, anio_lectivo, id_institucion)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [nombre_curso, grado, jornada, anio_lectivo, id_institucion]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ message: "La institución indicada no existe" });
    }
    res.status(500).json({ message: "Error al crear el curso", error: error.message });
  }
};

// PUT /courses/:id
export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_curso, grado, jornada, anio_lectivo, id_institucion } = req.body;
    const result = await pool.query(
      `UPDATE cursos
       SET nombre_curso = COALESCE($1, nombre_curso),
           grado = COALESCE($2, grado),
           jornada = COALESCE($3, jornada),
           anio_lectivo = COALESCE($4, anio_lectivo),
           id_institucion = COALESCE($5, id_institucion)
       WHERE id_curso = $6
       RETURNING *`,
      [nombre_curso, grado, jornada, anio_lectivo, id_institucion, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Curso no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el curso", error: error.message });
  }
};

// DELETE /courses/:id
export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM cursos WHERE id_curso = $1 RETURNING id_curso", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Curso no encontrado" });
    }
    res.json({ message: "Curso eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el curso", error: error.message });
  }
};
