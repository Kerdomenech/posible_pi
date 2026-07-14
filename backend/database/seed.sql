-- Datos de ejemplo para probar el sistema rápidamente
-- Ejecutar después de schema.sql

INSERT INTO localidades (nombre_localidad, departamento) VALUES
  ('Barranquilla', 'Atlántico'),
  ('Soledad', 'Atlántico');

INSERT INTO instituciones (nombre_institucion, codigo_dane, direccion, telefono, id_localidad) VALUES
  ('IE Simón Bolívar', '108001000123', 'Cra 45 #10-20', '3001234567', 1),
  ('IE La Esperanza', '108001000456', 'Calle 30 #15-40', '3007654321', 2);

INSERT INTO cursos (nombre_curso, grado, jornada, anio_lectivo, id_institucion) VALUES
  ('9-A', '9', 'Mañana', 2026, 1),
  ('10-B', '10', 'Tarde', 2026, 1),
  ('8-A', '8', 'Única', 2026, 2);

-- Personas (base para estudiante, profesor, psicólogo, administrador)
INSERT INTO personas (numero_documento, tipo_documento, nombres, apellidos, fecha_nacimiento, genero, direccion, telefono, correo_electronico) VALUES
  ('1001', 'TI', 'Juan David', 'Pérez Gómez', '2010-05-14', 'Masculino', 'Calle 1 #2-3', '3001112233', 'juan.perez@estudiante.edu.co'),
  ('2001', 'CC', 'María', 'Rodríguez Luna', '1985-03-20', 'Femenino', 'Calle 5 #6-7', '3002223344', 'maria.rodriguez@docente.edu.co'),
  ('3001', 'CC', 'Carlos', 'Martínez Ruiz', '1990-07-11', 'Masculino', 'Calle 8 #9-10', '3003334455', 'carlos.martinez@psicologia.edu.co'),
  ('4001', 'CC', 'Ana', 'Torres Silva', '1980-01-30', 'Femenino', 'Calle 12 #13-14', '3004445566', 'ana.torres@admin.edu.co');

INSERT INTO estudiantes (numero_documento, id_curso, es_mayor_edad, tipo_discapacidad, diagnostico, observaciones) VALUES
  ('1001', 1, FALSE, 'Ninguna', FALSE, 'Estudiante sin novedades reportadas');

INSERT INTO profesores (numero_documento, especialidad, id_curso) VALUES
  ('2001', 'Ciencias Sociales', 1);

INSERT INTO psicologos (numero_documento, tarjeta_profesional) VALUES
  ('3001', 'TP-045678');

INSERT INTO administradores (numero_documento) VALUES
  ('4001');

INSERT INTO usuarios (numero_documento, correo, contrasena, rol, id_institucion) VALUES
  ('4001', 'ana.torres@admin.edu.co', 'temporal123', 'administrador', 1),
  ('2001', 'maria.rodriguez@docente.edu.co', 'temporal123', 'profesor', 1),
  ('3001', 'carlos.martinez@psicologia.edu.co', 'temporal123', 'psicologo', 1);

INSERT INTO pretests (fecha, puntaje, observaciones, numero_documento_estudiante, numero_documento_profesor) VALUES
  ('2026-06-01', 65.5, 'Aplicado en clase de orientación', '1001', '2001');

INSERT INTO alertas (fecha, nivel_alerta, tipo_alerta, descripcion, estado, id_pretest, numero_documento_profesor) VALUES
  ('2026-06-01', 'Medio', 'Riesgo emocional', 'Puntaje de pretest sugiere seguimiento', 'Nueva', 1, '2001');

INSERT INTO tests_psicologicos (nombre_test, descripcion, area) VALUES
  ('Escala de Ansiedad Infantil', 'Evalúa niveles de ansiedad en menores', 'Emocional');

INSERT INTO habilitaciones_test (numero_documento_estudiante, numero_documento_psicologo) VALUES
  ('1001', '3001');

INSERT INTO habilitaciones_cita (numero_documento_estudiante, numero_documento_psicologo) VALUES
  ('1001', '3001');

INSERT INTO citas_psicologicas (fecha, hora, motivo, estado, numero_documento_estudiante, numero_documento_psicologo) VALUES
  ('2026-07-20', '09:00:00', 'Seguimiento por alerta emocional', 'Pendiente', '1001', '3001');

INSERT INTO anamnesis (fecha, motivo_consulta, antecedentes_personales, antecedentes_familiares, diagnostico, recomendaciones, seguimiento, numero_documento_psicologo, numero_documento_estudiante) VALUES
  ('2026-07-20', 'Seguimiento a alerta de riesgo medio', 'Sin antecedentes relevantes', 'Padres separados', 'Ansiedad leve', 'Seguimiento quincenal', 'En curso', '3001', '1001');

INSERT INTO piar (fecha, descripcion, objetivos, estrategias, seguimiento, id_anamnesis) VALUES
  ('2026-07-20', 'Plan individual de ajustes razonables', 'Mejorar manejo de ansiedad en el aula', 'Pausas activas, tutor de apoyo', 'Revisión mensual', 1);

INSERT INTO tareas_cognitivas (descripcion, fecha_inicio, estado, id_anamnesis, numero_documento_estudiante) VALUES
  ('Ejercicios de respiración diaria', '2026-07-21', 'Asignada', 1, '1001');
