import { pool } from "../config/db.js";

const SELECT_BASE = `
  SELECT
    p.numero_documento, p.tipo_documento, p.nombres, p.apellidos, p.fecha_nacimiento,
    p.genero, p.direccion, p.telefono, p.correo_electronico,
    e.id_curso, e.es_mayor_edad, e.tipo_discapacidad, e.diagnostico, e.observaciones,
    c.nombre_curso, c.grado, c.jornada, i.nombre_institucion
  FROM estudiantes e
  JOIN personas p ON e.numero_documento = p.numero_documento
  LEFT JOIN cursos c ON e.id_curso = c.id_curso
  LEFT JOIN instituciones i ON c.id_institucion = i.id_institucion
`;

// GET /students
export const getStudents = async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_BASE} ORDER BY p.numero_documento`);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener estudiantes", error: error.message });
  }
};

// GET /students/:id  (id = numero_documento)
export const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`${SELECT_BASE} WHERE p.numero_documento = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Estudiante no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el estudiante", error: error.message });
  }
};

// POST /students
// Crea la persona (si no existe) y el registro de estudiante en una sola transacción.
export const createStudent = async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      numero_documento, tipo_documento, nombres, apellidos, fecha_nacimiento,
      genero, direccion, telefono, correo_electronico,
      id_curso, es_mayor_edad, tipo_discapacidad, diagnostico, observaciones,
    } = req.body;

    if (!numero_documento || !tipo_documento || !nombres || !apellidos) {
      return res.status(400).json({
        message: "numero_documento, tipo_documento, nombres y apellidos son obligatorios",
      });
    }

    await client.query("BEGIN");

    await client.query(
      `INSERT INTO personas (numero_documento, tipo_documento, nombres, apellidos, fecha_nacimiento, genero, direccion, telefono, correo_electronico)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (numero_documento) DO UPDATE SET
         tipo_documento = EXCLUDED.tipo_documento,
         nombres = EXCLUDED.nombres,
         apellidos = EXCLUDED.apellidos,
         fecha_nacimiento = EXCLUDED.fecha_nacimiento,
         genero = EXCLUDED.genero,
         direccion = EXCLUDED.direccion,
         telefono = EXCLUDED.telefono,
         correo_electronico = EXCLUDED.correo_electronico`,
      [numero_documento, tipo_documento, nombres, apellidos, fecha_nacimiento || null, genero || null, direccion || null, telefono || null, correo_electronico || null]
    );

    const result = await client.query(
      `INSERT INTO estudiantes (numero_documento, id_curso, es_mayor_edad, tipo_discapacidad, diagnostico, observaciones)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [numero_documento, id_curso || null, es_mayor_edad || false, tipo_discapacidad || "Ninguna", diagnostico || false, observaciones || null]
    );

    await client.query("COMMIT");
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505") {
      return res.status(409).json({ message: "Ese estudiante ya está registrado" });
    }
    if (error.code === "23503") {
      return res.status(400).json({ message: "El curso indicado no existe" });
    }
    res.status(500).json({ message: "Error al crear el estudiante", error: error.message });
  } finally {
    client.release();
  }
};

// PUT /students/:id
export const updateStudent = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const {
      tipo_documento, nombres, apellidos, fecha_nacimiento, genero, direccion, telefono, correo_electronico,
      id_curso, es_mayor_edad, tipo_discapacidad, diagnostico, observaciones,
    } = req.body;

    await client.query("BEGIN");

    await client.query(
      `UPDATE personas SET
         tipo_documento = COALESCE($1, tipo_documento),
         nombres = COALESCE($2, nombres),
         apellidos = COALESCE($3, apellidos),
         fecha_nacimiento = COALESCE($4, fecha_nacimiento),
         genero = COALESCE($5, genero),
         direccion = COALESCE($6, direccion),
         telefono = COALESCE($7, telefono),
         correo_electronico = COALESCE($8, correo_electronico)
       WHERE numero_documento = $9`,
      [tipo_documento, nombres, apellidos, fecha_nacimiento, genero, direccion, telefono, correo_electronico, id]
    );

    const result = await client.query(
      `UPDATE estudiantes SET
         id_curso = COALESCE($1, id_curso),
         es_mayor_edad = COALESCE($2, es_mayor_edad),
         tipo_discapacidad = COALESCE($3, tipo_discapacidad),
         diagnostico = COALESCE($4, diagnostico),
         observaciones = COALESCE($5, observaciones)
       WHERE numero_documento = $6
       RETURNING *`,
      [id_curso, es_mayor_edad, tipo_discapacidad, diagnostico, observaciones, id]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Estudiante no encontrado" });
    }

    await client.query("COMMIT");
    res.json(result.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(500).json({ message: "Error al actualizar el estudiante", error: error.message });
  } finally {
    client.release();
  }
};

// DELETE /students/:id
// Elimina también la persona base (ON DELETE CASCADE se encarga del resto).
export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM personas WHERE numero_documento = $1 RETURNING numero_documento", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Estudiante no encontrado" });
    }
    res.json({ message: "Estudiante eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el estudiante", error: error.message });
  }
};
