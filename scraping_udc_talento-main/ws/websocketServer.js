// websocketServer.js
import { WebSocketServer } from "ws";
import { PerformanceMetrics } from "../utils/performance.js";
import { setActiveSocket } from "../socketRef.js";
import { handleMessage } from "./messageHandler.js";

let wss = null;
let clientConnections = new Set();

/**
 * Inicia el WebSocketServer usando un servidor HTTP existente.
 * @param {http.Server} server - El servidor HTTP de Express.
 */
export function startWebSocketServer(server) {
  wss = new WebSocketServer({ server }); // Reutiliza el mismo servidor HTTP
  let clientConnection = null;

  wss.on("connection", (ws) => {
    console.log(`🔗 Cliente conectado al WebSocket - Total: ${clientConnections.size + 1}`);
    clientConnection = ws;
    clientConnections.add(ws);
    setActiveSocket(ws);

    ws.on("message", async (data) => {
      const start = PerformanceMetrics.start("Procesamiento de mensaje WS");
      try {
        const message = JSON.parse(data);
        await handleMessage(ws, message, clientConnection);
      } catch (error) {
        console.error("Error procesando mensaje:", error);
      }
      PerformanceMetrics.end("Procesamiento de mensaje WS", start);
    });

    ws.on("close", () => {
      console.log(`❌ Cliente desconectado del WebSocket - Total: ${clientConnections.size - 1}`);
      clientConnection = null;
      clientConnections.delete(ws);
    });
  });

  console.log(`🧠 Scraper WS activo en el mismo servidor HTTP`);
}

/**
 * 📡 Transmitir mensaje a todos los clientes conectados
 * @param {Object} message - Mensaje a transmitir
 */
export function broadcastToClients(message) {
  if (clientConnections.size === 0) {
    return;
  }

  const messageStr = JSON.stringify(message);
  
  clientConnections.forEach(ws => {
    if (ws.readyState === ws.OPEN) {
      try {
        ws.send(messageStr);
      } catch (error) {
        console.error("❌ Error enviando mensaje a cliente:", error);
        clientConnections.delete(ws);
      }
    } else {
      clientConnections.delete(ws);
    }
  });
}