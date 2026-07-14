import { pool } from "../config/db.js";

// GET /institutions
export const getInstitutions = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT i.*, l.nombre_localidad, l.departamento
       FROM instituciones i
       JOIN localidades l ON i.id_localidad = l.id_localidad
       ORDER BY i.id_institucion`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener instituciones", error: error.message });
  }
};

// GET /institutions/:id
export const getInstitutionById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT i.*, l.nombre_localidad, l.departamento
       FROM instituciones i
       JOIN localidades l ON i.id_localidad = l.id_localidad
       WHERE i.id_institucion = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Institución no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener la institución", error: error.message });
  }
};

// POST /institutions
export const createInstitution = async (req, res) => {
  try {
    const { nombre_institucion, codigo_dane, direccion, telefono, id_localidad } = req.body;
    if (!nombre_institucion || !id_localidad) {
      return res.status(400).json({ message: "nombre_institucion e id_localidad son obligatorios" });
    }
    const result = await pool.query(
      `INSERT INTO instituciones (nombre_institucion, codigo_dane, direccion, telefono, id_localidad)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [nombre_institucion, codigo_dane || null, direccion || null, telefono || null, id_localidad]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Ese código DANE ya está registrado" });
    }
    if (error.code === "23503") {
      return res.status(400).json({ message: "La localidad indicada no existe" });
    }
    res.status(500).json({ message: "Error al crear la institución", error: error.message });
  }
};

// PUT /institutions/:id
export const updateInstitution = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_institucion, codigo_dane, direccion, telefono, id_localidad } = req.body;
    const result = await pool.query(
      `UPDATE instituciones
       SET nombre_institucion = COALESCE($1, nombre_institucion),
           codigo_dane = COALESCE($2, codigo_dane),
           direccion = COALESCE($3, direccion),
           telefono = COALESCE($4, telefono),
           id_localidad = COALESCE($5, id_localidad)
       WHERE id_institucion = $6
       RETURNING *`,
      [nombre_institucion, codigo_dane, direccion, telefono, id_localidad, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Institución no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar la institución", error: error.message });
  }
};

// DELETE /institutions/:id
export const deleteInstitution = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM instituciones WHERE id_institucion = $1 RETURNING id_institucion", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Institución no encontrada" });
    }
    res.json({ message: "Institución eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la institución", error: error.message });
  }
};
