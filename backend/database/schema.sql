-- =====================================================================
-- SISTEMA DE APOYO PSICOLÓGICO ESCOLAR - Barranquilla Convive
-- Script de creación de base de datos basado en el Modelo Entidad-Relación
-- =====================================================================

DROP TABLE IF EXISTS tareas_cognitivas CASCADE;
DROP TABLE IF EXISTS alertas CASCADE;
DROP TABLE IF EXISTS pretests CASCADE;
DROP TABLE IF EXISTS resultados_test CASCADE;
DROP TABLE IF EXISTS tests_psicologicos CASCADE;
DROP TABLE IF EXISTS habilitaciones_test CASCADE;
DROP TABLE IF EXISTS habilitaciones_cita CASCADE;
DROP TABLE IF EXISTS citas_psicologicas CASCADE;
DROP TABLE IF EXISTS dua CASCADE;
DROP TABLE IF EXISTS piar CASCADE;
DROP TABLE IF EXISTS anamnesis CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP TABLE IF EXISTS administradores CASCADE;
DROP TABLE IF EXISTS psicologos CASCADE;
DROP TABLE IF EXISTS profesores CASCADE;
DROP TABLE IF EXISTS estudiantes CASCADE;
DROP TABLE IF EXISTS personas CASCADE;
DROP TABLE IF EXISTS cursos CASCADE;
DROP TABLE IF EXISTS instituciones CASCADE;
DROP TABLE IF EXISTS localidades CASCADE;

-- =====================================================================
-- 1. LOCALIDAD  --(1:N)-->  INSTITUCION
-- =====================================================================
CREATE TABLE localidades (
  id_localidad     SERIAL PRIMARY KEY,
  nombre_localidad VARCHAR(120) NOT NULL,
  departamento     VARCHAR(120) NOT NULL
);

CREATE TABLE instituciones (
  id_institucion     SERIAL PRIMARY KEY,
  nombre_institucion VARCHAR(150) NOT NULL,
  codigo_dane        VARCHAR(30) UNIQUE,
  direccion          VARCHAR(200),
  telefono           VARCHAR(30),
  id_localidad       INTEGER NOT NULL REFERENCES localidades(id_localidad)
);

-- =====================================================================
-- 2. CURSO (N:1 INSTITUCION)
-- =====================================================================
CREATE TABLE cursos (
  id_curso      SERIAL PRIMARY KEY,
  nombre_curso  VARCHAR(80) NOT NULL,
  grado         VARCHAR(40) NOT NULL,
  jornada       VARCHAR(20) NOT NULL CHECK (jornada IN ('Mañana','Tarde','Noche','Única')),
  anio_lectivo  INTEGER NOT NULL,
  id_institucion INTEGER NOT NULL REFERENCES instituciones(id_institucion)
);

-- =====================================================================
-- 3. PERSONA (superentidad) - ESTUDIANTE / PROFESOR / PSICOLOGO / ADMINISTRADOR
-- =====================================================================
CREATE TABLE personas (
  numero_documento  VARCHAR(20) PRIMARY KEY,
  tipo_documento    VARCHAR(20) NOT NULL,
  nombres           VARCHAR(100) NOT NULL,
  apellidos         VARCHAR(100) NOT NULL,
  fecha_nacimiento  DATE,
  genero            VARCHAR(20),
  direccion         VARCHAR(200),
  telefono          VARCHAR(30),
  correo_electronico VARCHAR(150)
);

CREATE TABLE estudiantes (
  numero_documento VARCHAR(20) PRIMARY KEY REFERENCES personas(numero_documento) ON DELETE CASCADE,
  id_curso          INTEGER REFERENCES cursos(id_curso),
  es_mayor_edad     BOOLEAN NOT NULL DEFAULT FALSE,
  tipo_discapacidad VARCHAR(20) CHECK (tipo_discapacidad IN ('Fisica','Cognitiva','Sensorial','Ninguna')) DEFAULT 'Ninguna',
  diagnostico       BOOLEAN NOT NULL DEFAULT FALSE,
  observaciones     TEXT
);

CREATE TABLE profesores (
  numero_documento VARCHAR(20) PRIMARY KEY REFERENCES personas(numero_documento) ON DELETE CASCADE,
  especialidad      VARCHAR(100),
  id_curso          INTEGER REFERENCES cursos(id_curso)
);

CREATE TABLE psicologos (
  numero_documento    VARCHAR(20) PRIMARY KEY REFERENCES personas(numero_documento) ON DELETE CASCADE,
  tarjeta_profesional VARCHAR(50) NOT NULL
);

CREATE TABLE administradores (
  numero_documento VARCHAR(20) PRIMARY KEY REFERENCES personas(numero_documento) ON DELETE CASCADE
);

-- =====================================================================
-- 4. USUARIOS (autenticación / login del sistema)
-- =====================================================================
CREATE TABLE usuarios (
  id_usuario      SERIAL PRIMARY KEY,
  numero_documento VARCHAR(20) REFERENCES personas(numero_documento) ON DELETE CASCADE,
  correo          VARCHAR(150) NOT NULL UNIQUE,
  contrasena      VARCHAR(255) NOT NULL,
  rol             VARCHAR(20) NOT NULL CHECK (rol IN ('administrador','profesor','psicologo')),
  id_institucion  INTEGER REFERENCES instituciones(id_institucion)
);

-- =====================================================================
-- 5. ANAMNESIS / HISTORIA CLINICA (1:N con estudiante y psicologo)
-- =====================================================================
CREATE TABLE anamnesis (
  id_anamnesis              SERIAL PRIMARY KEY,
  fecha                     DATE NOT NULL DEFAULT CURRENT_DATE,
  motivo_consulta           TEXT,
  antecedentes_personales   TEXT,
  antecedentes_familiares   TEXT,
  diagnostico               TEXT,
  recomendaciones           TEXT,
  seguimiento               TEXT,
  numero_documento_psicologo  VARCHAR(20) NOT NULL REFERENCES psicologos(numero_documento),
  numero_documento_estudiante VARCHAR(20) NOT NULL REFERENCES estudiantes(numero_documento)
);

-- SUSTENTA 0..1 -> PIAR / DUA
CREATE TABLE piar (
  id_piar       SERIAL PRIMARY KEY,
  fecha         DATE NOT NULL DEFAULT CURRENT_DATE,
  descripcion   TEXT,
  objetivos     TEXT,
  estrategias   TEXT,
  seguimiento   TEXT,
  id_anamnesis  INTEGER REFERENCES anamnesis(id_anamnesis)
);

CREATE TABLE dua (
  id_dua        SERIAL PRIMARY KEY,
  fecha         DATE NOT NULL DEFAULT CURRENT_DATE,
  descripcion   TEXT,
  principios    TEXT,
  estrategias   TEXT,
  ajustes       TEXT,
  id_anamnesis  INTEGER REFERENCES anamnesis(id_anamnesis)
);

-- =====================================================================
-- 6. CITA PSICOLOGICA (N:1 estudiante, N:1 psicologo)
-- =====================================================================
CREATE TABLE citas_psicologicas (
  id_cita   SERIAL PRIMARY KEY,
  fecha     DATE NOT NULL,
  hora      TIME NOT NULL,
  motivo    TEXT,
  estado    VARCHAR(20) NOT NULL CHECK (estado IN ('Pendiente','Confirmada','Atendida','Cancelada')) DEFAULT 'Pendiente',
  numero_documento_estudiante VARCHAR(20) NOT NULL REFERENCES estudiantes(numero_documento),
  numero_documento_psicologo  VARCHAR(20) NOT NULL REFERENCES psicologos(numero_documento)
);

-- HABILITA: el psicólogo habilita a un estudiante para solicitar citas
CREATE TABLE habilitaciones_cita (
  id_habilitacion_cita SERIAL PRIMARY KEY,
  fecha_habilitacion   DATE NOT NULL DEFAULT CURRENT_DATE,
  estado               VARCHAR(20) NOT NULL CHECK (estado IN ('Activa','Inactiva')) DEFAULT 'Activa',
  numero_documento_estudiante VARCHAR(20) NOT NULL REFERENCES estudiantes(numero_documento),
  numero_documento_psicologo  VARCHAR(20) NOT NULL REFERENCES psicologos(numero_documento)
);

-- HABILITA: el psicólogo habilita a un estudiante para presentar tests psicológicos
CREATE TABLE habilitaciones_test (
  id_habilitacion_test SERIAL PRIMARY KEY,
  fecha_habilitacion   DATE NOT NULL DEFAULT CURRENT_DATE,
  estado               VARCHAR(20) NOT NULL CHECK (estado IN ('Activa','Inactiva')) DEFAULT 'Activa',
  numero_documento_estudiante VARCHAR(20) NOT NULL REFERENCES estudiantes(numero_documento),
  numero_documento_psicologo  VARCHAR(20) NOT NULL REFERENCES psicologos(numero_documento)
);

-- =====================================================================
-- 7. TEST PSICOLOGICO / RESULTADO TEST
-- =====================================================================
CREATE TABLE tests_psicologicos (
  id_test      SERIAL PRIMARY KEY,
  nombre_test  VARCHAR(120) NOT NULL,
  descripcion  TEXT,
  area         VARCHAR(20) NOT NULL CHECK (area IN ('Cognitiva','Emocional','Conductual'))
);

CREATE TABLE resultados_test (
  id_resultado_test SERIAL PRIMARY KEY,
  fecha             DATE NOT NULL DEFAULT CURRENT_DATE,
  puntaje           NUMERIC(6,2) NOT NULL,
  nivel             VARCHAR(20) NOT NULL CHECK (nivel IN ('Bajo','Medio','Alto')),
  observaciones     TEXT,
  id_test           INTEGER NOT NULL REFERENCES tests_psicologicos(id_test),
  numero_documento_estudiante VARCHAR(20) NOT NULL REFERENCES estudiantes(numero_documento)
);

-- =====================================================================
-- 8. PRETEST (aplicado por el profesor) -> GENERA -> ALERTA
-- =====================================================================
CREATE TABLE pretests (
  id_pretest SERIAL PRIMARY KEY,
  fecha      DATE NOT NULL DEFAULT CURRENT_DATE,
  puntaje    NUMERIC(6,2) NOT NULL,
  observaciones TEXT,
  numero_documento_estudiante VARCHAR(20) NOT NULL REFERENCES estudiantes(numero_documento),
  numero_documento_profesor   VARCHAR(20) NOT NULL REFERENCES profesores(numero_documento)
);

CREATE TABLE alertas (
  id_alerta    SERIAL PRIMARY KEY,
  fecha        DATE NOT NULL DEFAULT CURRENT_DATE,
  nivel_alerta VARCHAR(20) NOT NULL CHECK (nivel_alerta IN ('Bajo','Medio','Alto')),
  tipo_alerta  VARCHAR(80),
  descripcion  TEXT,
  estado       VARCHAR(20) NOT NULL CHECK (estado IN ('Nueva','Revisada','Cerrada')) DEFAULT 'Nueva',
  id_pretest   INTEGER NOT NULL REFERENCES pretests(id_pretest),
  numero_documento_profesor VARCHAR(20) REFERENCES profesores(numero_documento)
);

-- =====================================================================
-- 9. TAREA COGNITIVA (asignada desde anamnesis, realizada por estudiante)
-- =====================================================================
CREATE TABLE tareas_cognitivas (
  id_tarea     SERIAL PRIMARY KEY,
  descripcion  TEXT NOT NULL,
  fecha_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
  fecha_fin    DATE,
  estado       VARCHAR(20) NOT NULL CHECK (estado IN ('Asignada','En progreso','Finalizada')) DEFAULT 'Asignada',
  id_anamnesis INTEGER REFERENCES anamnesis(id_anamnesis),
  numero_documento_estudiante VARCHAR(20) NOT NULL REFERENCES estudiantes(numero_documento)
);

-- =====================================================================
-- Índices útiles
-- =====================================================================
CREATE INDEX idx_estudiantes_curso ON estudiantes(id_curso);
CREATE INDEX idx_cursos_institucion ON cursos(id_institucion);
CREATE INDEX idx_instituciones_localidad ON instituciones(id_localidad);
CREATE INDEX idx_citas_estudiante ON citas_psicologicas(numero_documento_estudiante);
CREATE INDEX idx_citas_psicologo ON citas_psicologicas(numero_documento_psicologo);
CREATE INDEX idx_anamnesis_estudiante ON anamnesis(numero_documento_estudiante);
CREATE INDEX idx_alertas_pretest ON alertas(id_pretest);
CREATE INDEX idx_resultados_test_estudiante ON resultados_test(numero_documento_estudiante);
