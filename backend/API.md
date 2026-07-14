# API Barranquilla Convive

Todas las entidades siguen el mismo patrón REST:
`GET /recurso`, `GET /recurso/:id`, `POST /recurso`, `PUT /recurso/:id`, `DELETE /recurso/:id`
(salvo excepciones señaladas explícitamente).

## Localidades — `/localidades`
CRUD simple. Campos: `nombre_localidad`, `departamento`.

## Instituciones — `/institutions`
CRUD. Campos: `nombre_institucion`, `codigo_dane`, `direccion`, `telefono`, `id_localidad` (FK).

## Cursos — `/courses`
CRUD. Campos: `nombre_curso`, `grado`, `jornada` (Mañana/Tarde/Noche/Única), `anio_lectivo`, `id_institucion` (FK).

## Personas — `/persons`
Superentidad de identidad (usada por estudiantes, profesores, psicólogos y administradores).
PK: `numero_documento`. Campos: `tipo_documento`, `nombres`, `apellidos`, `fecha_nacimiento`, `genero`, `direccion`, `telefono`, `correo_electronico`.

## Estudiantes — `/students`
`POST` y `PUT` crean/actualizan la persona y el registro de estudiante en una sola transacción.
Campos: datos de persona + `id_curso`, `es_mayor_edad`, `tipo_discapacidad` (Fisica/Cognitiva/Sensorial/Ninguna), `diagnostico`, `observaciones`.

## Profesores — `/teachers`
Igual patrón que estudiantes. Campos propios: `especialidad`, `id_curso`.

## Psicólogos — `/psychologists`
Igual patrón. Campo propio obligatorio: `tarjeta_profesional`.

## Administradores — `/administrators`
Igual patrón (sin `PUT`, solo alta y baja).

## Usuarios (login) — `/users`
- CRUD estándar.
- `POST /users/login` — body `{ correo, contrasena }`. Devuelve los datos del usuario (sin la contraseña) si son correctos.

## Anamnesis / Historia clínica — `/anamnesis`
Campos: `fecha`, `motivo_consulta`, `antecedentes_personales`, `antecedentes_familiares`, `diagnostico`, `recomendaciones`, `seguimiento`, `numero_documento_psicologo`, `numero_documento_estudiante`.

## PIAR — `/piar`
Plan Individual de Ajustes Razonables, opcionalmente ligado a una anamnesis (`id_anamnesis`).

## DUA — `/dua`
Diseño Universal de Aprendizaje, opcionalmente ligado a una anamnesis (`id_anamnesis`).

## Tareas cognitivas — `/cognitive-tasks`
Asignadas desde una anamnesis a un estudiante. Estado: Asignada / En progreso / Finalizada.

## Citas psicológicas — `/appointments`
- `POST` valida que el estudiante tenga una **habilitación de cita activa** (`/appointment-authorizations`); si no, responde `403`.
- Estado: Pendiente / Confirmada / Atendida / Cancelada.

## Habilitaciones de cita — `/appointment-authorizations`
El psicólogo habilita a un estudiante para poder solicitar citas. Estado: Activa / Inactiva.

## Habilitaciones de test — `/test-authorizations`
El psicólogo habilita a un estudiante para poder presentar tests psicológicos. Estado: Activa / Inactiva.

## Tests psicológicos — `/psych-tests`
Catálogo de tests. Campos: `nombre_test`, `descripcion`, `area` (Cognitiva/Emocional/Conductual).

## Resultados de test — `/test-results`
- `POST` valida que el estudiante tenga una **habilitación de test activa**; si no, responde `403`.
- Campos: `fecha`, `puntaje`, `nivel` (Bajo/Medio/Alto), `observaciones`, `id_test`, `numero_documento_estudiante`.

## Pretests — `/pretests`
- Aplicado por un profesor a un estudiante.
- `POST /pretests` **genera automáticamente una alerta** si el `puntaje` es menor al umbral (por defecto 70, configurable con `umbral_alerta` en el body). La respuesta incluye `alerta_generada` con la alerta creada (o `null` si no aplicó).

## Alertas — `/alerts`
Ligadas a un pretest y, opcionalmente, al profesor que la generó/revisa.
- `GET /alerts/stats/admin` — total de estudiantes, alertas críticas (nivel Alto) y alertas por localidad.
- `GET /alerts/stats/teacher` — listado de estudiantes con su último nivel de alerta.

---

### Notas de diseño
- Todas las entidades de tipo "persona" (estudiante, profesor, psicólogo, administrador) comparten la tabla `personas` mediante herencia por PK compartida (patrón "superentidad" del DER).
- Los `POST`/`PUT` de estas entidades hacen `UPSERT` sobre `personas` dentro de una transacción, para poder crear el registro completo con una sola petición.
- Las contraseñas se guardan en texto plano en este prototipo — **antes de producción se recomienda usar `bcrypt`** para hashear `contrasena`.
