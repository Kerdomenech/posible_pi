import { createCrudController } from "../utils/crudFactory.js";

export const {
  getAll: getLocalidades,
  getById: getLocalidadById,
  create: createLocalidad,
  update: updateLocalidad,
  remove: deleteLocalidad,
} = createCrudController({
  table: "localidades",
  pk: "id_localidad",
  fields: ["nombre_localidad", "departamento"],
  required: ["nombre_localidad", "departamento"],
  entityName: "la localidad",
});
