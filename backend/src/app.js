import express from "express";
import usersRoutes from "./routes/usersRoutes.js";
import institutionsRoutes from "./routes/institutionsRoutes.js";
import studentsRoutes from "./routes/studentsRoutes.js";
import alertsRoutes from "./routes/alertsRoutes.js";
import localidadesRoutes from "./routes/localidadesRoutes.js";
import coursesRoutes from "./routes/coursesRoutes.js";
import personsRoutes from "./routes/personsRoutes.js";
import teachersRoutes from "./routes/teachersRoutes.js";
import psychologistsRoutes from "./routes/psychologistsRoutes.js";
import administratorsRoutes from "./routes/administratorsRoutes.js";
import anamnesisRoutes from "./routes/anamnesisRoutes.js";
import piarRoutes from "./routes/piarRoutes.js";
import duaRoutes from "./routes/duaRoutes.js";
import appointmentsRoutes from "./routes/appointmentsRoutes.js";
import habilitacionesCitaRoutes from "./routes/habilitacionesCitaRoutes.js";
import habilitacionesTestRoutes from "./routes/habilitacionesTestRoutes.js";
import psychTestsRoutes from "./routes/psychTestsRoutes.js";
import testResultsRoutes from "./routes/testResultsRoutes.js";
import pretestsRoutes from "./routes/pretestsRoutes.js";
import cognitiveTasksRoutes from "./routes/cognitiveTasksRoutes.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Servidor inicializado" });
});

// Ubicación / instituciones / cursos
app.use("/localidades", localidadesRoutes);
app.use("/institutions", institutionsRoutes);
app.use("/courses", coursesRoutes);

// Personas y sus roles
app.use("/persons", personsRoutes);
app.use("/students", studentsRoutes);
app.use("/teachers", teachersRoutes);
app.use("/psychologists", psychologistsRoutes);
app.use("/administrators", administratorsRoutes);
app.use("/users", usersRoutes);

// Historia clínica, PIAR/DUA, tareas
app.use("/anamnesis", anamnesisRoutes);
app.use("/piar", piarRoutes);
app.use("/dua", duaRoutes);
app.use("/cognitive-tasks", cognitiveTasksRoutes);

// Citas y habilitaciones
app.use("/appointments", appointmentsRoutes);
app.use("/appointment-authorizations", habilitacionesCitaRoutes);
app.use("/test-authorizations", habilitacionesTestRoutes);

// Tests psicológicos y resultados
app.use("/psych-tests", psychTestsRoutes);
app.use("/test-results", testResultsRoutes);

// Pretest y alertas
app.use("/pretests", pretestsRoutes);
app.use("/alerts", alertsRoutes);

export default app;
