import { createCrudController } from "../utils/crudFactory.js";

export const {
  getAll: getHabilitacionesCita,
  getById: getHabilitacionCitaById,
  create: createHabilitacionCita,
  update: updateHabilitacionCita,
  remove: deleteHabilitacionCita,
} = createCrudController({
  table: "habilitaciones_cita",
  pk: "id_habilitacion_cita",
  fields: ["fecha_habilitacion", "estado", "numero_documento_estudiante", "numero_documento_psicologo"],
  required: ["numero_documento_estudiante", "numero_documento_psicologo"],
  entityName: "la habilitación de cita",
});
