import express from "express";
import { prisma } from "../adapters/prismaClient.js";
import { PrismaMatchingRepository } from "../adapters/prismaMatchingRepository.js";
import { PrismaSessionRepository } from "../adapters/prismaSessionRepository.js";
import { MatchingService } from "../application/matchingService.js";
import { buildRoutes } from "../adapters/http/routes.js";

const PORT = process.env.PORT || 6004;

const app = express();
app.use(express.json());

const matchingRepository = new PrismaMatchingRepository(prisma);
const sessionRepository = new PrismaSessionRepository(prisma);
const matchingService = new MatchingService(matchingRepository);

app.use(buildRoutes(matchingService, sessionRepository));

app.get("/health", (_req, res) => {
	res.json({ ok: true, service: "ms-matching" });
});

app.listen(PORT, () => {
	console.log(`ms-matching escuchando en puerto ${PORT}`);
});
