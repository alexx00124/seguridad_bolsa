import express from "express";
import { prisma } from "../adapters/prismaClient.js";
import { PrismaAuthRepository } from "../adapters/prismaAuthRepository.js";
import { PrismaSessionRepository } from "../adapters/prismaSessionRepository.js";
import { AuthService } from "../application/authService.js";
import { buildRoutes } from "../adapters/http/routes.js";

const PORT = process.env.PORT || 6001;

const app = express();
app.use(express.json());

const authRepository = new PrismaAuthRepository(prisma);
const sessionRepository = new PrismaSessionRepository(prisma);
const authService = new AuthService(authRepository, sessionRepository);

app.use(buildRoutes(authService));

app.get("/health", (_req, res) => {
	res.json({ ok: true, service: "ms-auth" });
});

app.listen(PORT, () => {
	console.log(`ms-auth escuchando en puerto ${PORT}`);
});
