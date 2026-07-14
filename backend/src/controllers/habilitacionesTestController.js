import { createCrudController } from "../utils/crudFactory.js";

export const {
  getAll: getHabilitacionesTest,
  getById: getHabilitacionTestById,
  create: createHabilitacionTest,
  update: updateHabilitacionTest,
  remove: deleteHabilitacionTest,
} = createCrudController({
  table: "habilitaciones_test",
  pk: "id_habilitacion_test",
  fields: ["fecha_habilitacion", "estado", "numero_documento_estudiante", "numero_documento_psicologo"],
  required: ["numero_documento_estudiante", "numero_documento_psicologo"],
  entityName: "la habilitación de test",
});
