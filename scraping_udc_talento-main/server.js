import * as dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";

import { startWebSocketServer } from "./ws/websocketServer.js";
import professionRoutes from "./routes/professions.js";
import syncRoutes from "./routes/sync.js";
import { startMonthlyCleanup } from "./tasks/cleanupTask.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Para poder usar __dirname en ESModules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

startMonthlyCleanup();

// Middlewares
app.use(cors());
app.use(express.json());
app.use("/api", professionRoutes);
app.use("/api/sync", syncRoutes);

// 👉 Servir carpeta client como pública en la ruta raíz
app.use(express.static(path.join(__dirname, "client")));

// Crear servidor HTTP
const server = http.createServer(app);

// WebSocket
startWebSocketServer(server);

// Servir index.html desde la carpeta client en la ruta principal
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "client", "index.html"));
});

server.listen(PORT, () => {
  console.log("Texto de prueba");
  console.log(`🚀 Servidor escuchando en http://localhost:${PORT}`);
  console.log(`🔌 WebSocket activo en ws://localhost:${PORT}`);
});
