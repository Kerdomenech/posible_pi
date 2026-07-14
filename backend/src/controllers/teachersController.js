import { pool } from "../config/db.js";

const SELECT_BASE = `
  SELECT p.numero_documento, p.tipo_documento, p.nombres, p.apellidos,
         p.correo_electronico AS correo, p.telefono,
         t.especialidad, t.id_curso, c.nombre_curso
  FROM profesores t
  JOIN personas p ON t.numero_documento = p.numero_documento
  LEFT JOIN cursos c ON t.id_curso = c.id_curso
`;

export const getTeachers = async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_BASE} ORDER BY p.numero_documento`);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener profesores", error: error.message });
  }
};

export const getTeacherById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`${SELECT_BASE} WHERE p.numero_documento = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Profesor no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el profesor", error: error.message });
  }
};

export const createTeacher = async (req, res) => {
  const client = await pool.connect();
  try {
    const { numero_documento, tipo_documento, nombres, apellidos, correo, telefono, especialidad, id_curso } = req.body;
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
      `INSERT INTO profesores (numero_documento, especialidad, id_curso) VALUES ($1,$2,$3) RETURNING *`,
      [numero_documento, especialidad || null, id_curso || null]
    );
    await client.query("COMMIT");
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505") return res.status(409).json({ message: "Ese profesor ya está registrado" });
    if (error.code === "23503") return res.status(400).json({ message: "El curso indicado no existe" });
    res.status(500).json({ message: "Error al crear el profesor", error: error.message });
  } finally {
    client.release();
  }
};

export const updateTeacher = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { nombres, apellidos, correo, telefono, especialidad, id_curso } = req.body;
    await client.query("BEGIN");
    await client.query(
      `UPDATE personas SET
         nombres = COALESCE($1, nombres), apellidos = COALESCE($2, apellidos),
         telefono = COALESCE($3, telefono), correo_electronico = COALESCE($4, correo_electronico)
       WHERE numero_documento = $5`,
      [nombres, apellidos, telefono, correo, id]
    );
    const result = await client.query(
      `UPDATE profesores SET especialidad = COALESCE($1, especialidad), id_curso = COALESCE($2, id_curso)
       WHERE numero_documento = $3 RETURNING *`,
      [especialidad, id_curso, id]
    );
    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Profesor no encontrado" });
    }
    await client.query("COMMIT");
    res.json(result.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(500).json({ message: "Error al actualizar el profesor", error: error.message });
  } finally {
    client.release();
  }
};

export const deleteTeacher = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM personas WHERE numero_documento = $1 RETURNING numero_documento", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Profesor no encontrado" });
    }
    res.json({ message: "Profesor eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el profesor", error: error.message });
  }
};
