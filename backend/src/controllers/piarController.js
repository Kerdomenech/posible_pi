import { createCrudController } from "../utils/crudFactory.js";

export const {
  getAll: getPiars,
  getById: getPiarById,
  create: createPiar,
  update: updatePiar,
  remove: deletePiar,
} = createCrudController({
  table: "piar",
  pk: "id_piar",
  fields: ["fecha", "descripcion", "objetivos", "estrategias", "seguimiento", "id_anamnesis"],
  required: ["descripcion"],
  entityName: "el PIAR",
});
