import { pool } from "../config/db.js";

/**
 * Genera controllers CRUD estándar (getAll, getById, create, update, remove)
 * para tablas simples de una sola entidad, sin joins complejos.
 *
 * @param {Object} opts
 * @param {string} opts.table        Nombre de la tabla en la BD
 * @param {string} opts.pk           Nombre de la columna llave primaria
 * @param {string[]} opts.fields     Columnas editables (sin incluir la PK)
 * @param {string[]} opts.required   Subconjunto de `fields` que son obligatorios en create
 * @param {string}   opts.entityName Nombre humano de la entidad (para mensajes de error)
 * @param {string}   [opts.orderBy]  Columna de orden (por defecto la PK)
 */
export function createCrudController({ table, pk, fields, required = [], entityName, orderBy }) {
  const order = orderBy || pk;

  const getAll = async (req, res) => {
    try {
      const result = await pool.query(`SELECT * FROM ${table} ORDER BY ${order}`);
      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ message: `Error al obtener ${entityName}`, error: error.message });
    }
  };

  const getById = async (req, res) => {
    try {
      const { id } = req.params;
      const result = await pool.query(`SELECT * FROM ${table} WHERE ${pk} = $1`, [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ message: `${entityName} no encontrado(a)` });
      }
      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ message: `Error al obtener ${entityName}`, error: error.message });
    }
  };

  const create = async (req, res) => {
    try {
      const missing = required.filter((f) => req.body[f] === undefined || req.body[f] === null || req.body[f] === "");
      if (missing.length > 0) {
        return res.status(400).json({ message: `Los campos ${missing.join(", ")} son obligatorios` });
      }
      const values = fields.map((f) => (req.body[f] === undefined ? null : req.body[f]));
      const placeholders = fields.map((_, i) => `$${i + 1}`).join(", ");
      const result = await pool.query(
        `INSERT INTO ${table} (${fields.join(", ")}) VALUES (${placeholders}) RETURNING *`,
        values
      );
      res.status(201).json(result.rows[0]);
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({ message: `Ya existe un registro con ese valor único`, error: error.message });
      }
      if (error.code === "23503") {
        return res.status(400).json({ message: `Referencia inválida (llave foránea)`, error: error.message });
      }
      res.status(500).json({ message: `Error al crear ${entityName}`, error: error.message });
    }
  };

  const update = async (req, res) => {
    try {
      const { id } = req.params;
      const setClause = fields.map((f, i) => `${f} = COALESCE($${i + 1}, ${f})`).join(", ");
      const values = fields.map((f) => (req.body[f] === undefined ? null : req.body[f]));
      const result = await pool.query(
        `UPDATE ${table} SET ${setClause} WHERE ${pk} = $${fields.length + 1} RETURNING *`,
        [...values, id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: `${entityName} no encontrado(a)` });
      }
      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ message: `Error al actualizar ${entityName}`, error: error.message });
    }
  };

  const remove = async (req, res) => {
    try {
      const { id } = req.params;
      const result = await pool.query(`DELETE FROM ${table} WHERE ${pk} = $1 RETURNING ${pk}`, [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ message: `${entityName} no encontrado(a)` });
      }
      res.json({ message: `${entityName} eliminado(a) correctamente` });
    } catch (error) {
      res.status(500).json({ message: `Error al eliminar ${entityName}`, error: error.message });
    }
  };

  return { getAll, getById, create, update, remove };
}
