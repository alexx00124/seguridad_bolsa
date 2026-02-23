import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});
import express from "express";
import { prisma } from "../adapters/prismaClient.js";
import { PrismaAuthRepository } from "../adapters/prismaAuthRepository.js";
import { PrismaLoginAuditRepository } from "../adapters/prismaLoginAuditRepository.js";
import { PrismaSessionRepository } from "../adapters/prismaSessionRepository.js";
import { PrismaTokenRepository } from "../adapters/prismaTokenRepository.js";
import { NodemailerEmailService } from "../adapters/nodemailerEmailService.js";
import { AuthService } from "../application/authService.js";
import { buildRoutes } from "../adapters/http/routes.js";

const PORT = process.env.PORT || 6001;

const app = express();
app.use(express.json());

const authRepository = new PrismaAuthRepository(prisma);
const loginAuditRepository = new PrismaLoginAuditRepository(prisma);
const sessionRepository = new PrismaSessionRepository(prisma);
const tokenRepository = new PrismaTokenRepository(prisma);
const emailService = new NodemailerEmailService();
const authService = new AuthService(
	authRepository,
	sessionRepository,
	tokenRepository,
	emailService,
	loginAuditRepository,
);
console.log("HOST:", process.env.SMTP_HOST);
console.log("USER:", process.env.SMTP_USER);
console.log("PASS:", process.env.SMTP_PASS ? "CARGADO" : "VACÍO");

app.use(buildRoutes(authService));

app.get("/health", (_req, res) => {
	res.json({ ok: true, service: "ms-auth" });
});

app.listen(PORT, () => {
	console.log(`ms-auth escuchando en puerto ${PORT}`);
});
