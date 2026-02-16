import express from "express";
import { prisma } from "../adapters/prismaClient.js";
import { PrismaRecommendationRepository } from "../adapters/prismaRecommendationRepository.js";
import { PrismaSessionRepository } from "../adapters/prismaSessionRepository.js";
import { RecommendationService } from "../application/recommendationService.js";
import { buildRoutes } from "../adapters/http/routes.js";

const PORT = process.env.PORT || 6005;

const app = express();
app.use(express.json());

const recommendationRepository = new PrismaRecommendationRepository(prisma);
const sessionRepository = new PrismaSessionRepository(prisma);
const recommendationService = new RecommendationService(recommendationRepository);

app.use(buildRoutes(recommendationService, sessionRepository));

app.get("/health", (_req, res) => {
	res.json({ ok: true, service: "ms-recommendation" });
});

app.listen(PORT, () => {
	console.log(`ms-recommendation escuchando en puerto ${PORT}`);
});
