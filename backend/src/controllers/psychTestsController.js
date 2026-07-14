import { createCrudController } from "../utils/crudFactory.js";

export const {
  getAll: getPsychTests,
  getById: getPsychTestById,
  create: createPsychTest,
  update: updatePsychTest,
  remove: deletePsychTest,
} = createCrudController({
  table: "tests_psicologicos",
  pk: "id_test",
  fields: ["nombre_test", "descripcion", "area"],
  required: ["nombre_test", "area"],
  entityName: "el test psicológico",
});
