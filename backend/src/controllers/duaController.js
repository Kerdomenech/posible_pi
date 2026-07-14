import { createCrudController } from "../utils/crudFactory.js";

export const {
  getAll: getDuas,
  getById: getDuaById,
  create: createDua,
  update: updateDua,
  remove: deleteDua,
} = createCrudController({
  table: "dua",
  pk: "id_dua",
  fields: ["fecha", "descripcion", "principios", "estrategias", "ajustes", "id_anamnesis"],
  required: ["descripcion"],
  entityName: "el DUA",
});
