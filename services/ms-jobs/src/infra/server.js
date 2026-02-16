import express from "express";
import { prisma } from "../adapters/prismaClient.js";
import { PrismaJobRepository } from "../adapters/prismaJobRepository.js";
import { PrismaSessionRepository } from "../adapters/prismaSessionRepository.js";
import { JobService } from "../application/jobService.js";
import { buildRoutes } from "../adapters/http/routes.js";

const PORT = process.env.PORT || 6003;

const app = express();
app.use(express.json());

const jobRepository = new PrismaJobRepository(prisma);
const sessionRepository = new PrismaSessionRepository(prisma);
const jobService = new JobService(jobRepository);

app.use(buildRoutes(jobService, sessionRepository));

app.get("/health", (_req, res) => {
	res.json({ ok: true, service: "ms-jobs" });
});

app.listen(PORT, () => {
	console.log(`ms-jobs escuchando en puerto ${PORT}`);
});
