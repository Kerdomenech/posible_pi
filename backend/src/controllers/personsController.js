import { createCrudController } from "../utils/crudFactory.js";

// La tabla "personas" es la superentidad de la que heredan
// estudiantes, profesores, psicologos y administradores.
// Se expone para poder registrar/consultar los datos comunes de identidad.
export const {
  getAll: getPersons,
  getById: getPersonById,
  create: createPerson,
  update: updatePerson,
  remove: deletePerson,
} = createCrudController({
  table: "personas",
  pk: "numero_documento",
  fields: [
    "tipo_documento",
    "nombres",
    "apellidos",
    "fecha_nacimiento",
    "genero",
    "direccion",
    "telefono",
    "correo_electronico",
  ],
  required: ["tipo_documento", "nombres", "apellidos"],
  entityName: "la persona",
});
