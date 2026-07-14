# Proyecto Integrador — Sistema de Apoyo Psicológico Escolar (Barranquilla Convive)

Backend en Node.js + Express + PostgreSQL, frontend en HTML/CSS/JS plano, siguiendo
el modelo entidad-relación del sistema de apoyo psicológico escolar.

## Requisitos previos

- Node.js 18+ y npm
- PostgreSQL 14+ instalado y corriendo localmente (o accesible por red)

## 1. Clonar y entrar al backend

```bash
cd backend
npm install
```

## 2. Configurar la base de datos

Crea la base de datos en PostgreSQL:

```bash
psql -U postgres -c "CREATE DATABASE barranquilla_convive;"
```

Carga el esquema (todas las tablas del modelo E-R):

```bash
psql -U postgres -d barranquilla_convive -f database/schema.sql
```

(Opcional) carga datos de ejemplo para probar rápido:

```bash
psql -U postgres -d barranquilla_convive -f database/seed.sql
```

## 3. Configurar variables de entorno

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales reales de PostgreSQL:

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_password
DB_NAME=barranquilla_convive
```

## 4. Levantar el backend

```bash
npm run dev     # con nodemon, recarga automática
# o
npm start       # producción
```

Si todo va bien verás en la consola:

```
✅ Conectado a PostgreSQL correctamente
Servidor corriendo en el puerto http://Localhost:3000
```

Prueba rápida: abre `http://localhost:3000/` — debe responder `{"message":"Servidor inicializado"}`.

Consulta `backend/API.md` para ver todos los endpoints disponibles.

## 5. Levantar el frontend

El frontend es HTML/JS plano (sin build). Basta con abrir `src/views/aut/login.html`
en el navegador, o servirlo con cualquier servidor estático, por ejemplo:

```bash
cd src
npx serve .
```

Asegúrate de que `src/views/global.js` apunte a la URL correcta del backend
(por defecto `http://localhost:3000`).

## Estructura del proyecto

```
backend/
  database/
    schema.sql      # DDL completo (18 tablas según el DER)
    seed.sql        # Datos de ejemplo
  src/
    config/db.js    # Conexión a PostgreSQL
    controllers/     # Lógica de cada entidad
    routes/          # Rutas Express por entidad
    utils/crudFactory.js  # CRUD genérico reutilizable
    app.js
    server.js
  API.md            # Documentación de endpoints
src/views/          # Frontend (login + panel de administrador)
```

## Notas importantes

- Las contraseñas se guardan en texto plano en este prototipo. Antes de pasar a
  producción, se recomienda usar `bcrypt` para hashear `contrasena` en `usuarios`.
- El esquema completo (`schema.sql`) reconstruye todas las tablas desde cero
  (`DROP TABLE ... CASCADE`), pensado para entornos de desarrollo/pruebas.
