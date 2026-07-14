import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

// El Pool maneja varias conexiones a la vez, es lo recomendado
// para un servidor Express (mejor que crear un Client por request).
export const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "barranquilla_convive",
});

// Pequeña prueba de conexión al arrancar el servidor
pool.connect()
  .then((client) => {
    console.log("✅ Conectado a PostgreSQL correctamente");
    client.release();
  })
  .catch((err) => {
    console.error("❌ Error al conectar a PostgreSQL:", err.message);
  });

export default pool;
