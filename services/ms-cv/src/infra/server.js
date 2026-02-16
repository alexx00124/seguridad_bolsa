import express from "express";
import { prisma } from "../adapters/prismaClient.js";
import { PrismaCvRepository } from "../adapters/prismaCvRepository.js";
import { PrismaSessionRepository } from "../adapters/prismaSessionRepository.js";
import { CvService } from "../application/cvService.js";
import { buildRoutes } from "../adapters/http/routes.js";

const PORT = process.env.PORT || 6002;

const app = express();
app.use(express.json());

const cvRepository = new PrismaCvRepository(prisma);
const sessionRepository = new PrismaSessionRepository(prisma);
const cvService = new CvService(cvRepository);

app.use(buildRoutes(cvService, sessionRepository));

app.get("/health", (_req, res) => {
	res.json({ ok: true, service: "ms-cv" });
});

app.listen(PORT, () => {
	console.log(`ms-cv escuchando en puerto ${PORT}`);
});
