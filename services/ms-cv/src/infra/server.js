import "dotenv/config";
import express from "express";
import { prisma } from "../adapters/prismaClient.js";
import { PrismaCvAttachmentRepository } from "../adapters/prismaCvAttachmentRepository.js";
import { PrismaCvAnalysisRepository } from "../adapters/prismaCvAnalysisRepository.js";
import { PrismaCvAuditRepository } from "../adapters/prismaCvAuditRepository.js";
import { PrismaCvRepository } from "../adapters/prismaCvRepository.js";
import { PrismaSessionRepository } from "../adapters/prismaSessionRepository.js";
import { PdfCvExtractor } from "../adapters/pdfCvExtractor.js";
import { PdfKitRenderer } from "../adapters/pdfKitRenderer.js";
import { S3FileStorage } from "../adapters/s3FileStorage.js";
import { CvService } from "../application/cvService.js";
import { buildRoutes } from "../adapters/http/routes.js";

const PORT = process.env.PORT || 6002;

const app = express();
app.use(express.json());

const cvRepository = new PrismaCvRepository(prisma);
const cvAttachmentRepository = new PrismaCvAttachmentRepository(prisma);
const cvAnalysisRepository = new PrismaCvAnalysisRepository(prisma);
const cvAuditRepository = new PrismaCvAuditRepository(prisma);
const sessionRepository = new PrismaSessionRepository(prisma);
const fileStorage = new S3FileStorage();
const cvExtractor = new PdfCvExtractor();
const pdfRenderer = new PdfKitRenderer();
const cvService = new CvService(
	cvRepository,
	fileStorage,
	cvExtractor,
	pdfRenderer,
	cvAttachmentRepository,
	cvAuditRepository,
	cvAnalysisRepository,
);

app.use(buildRoutes(cvService, sessionRepository));

app.get("/health", (_req, res) => {
	res.json({ ok: true, service: "ms-cv" });
});

app.listen(PORT, () => {
	console.log(`ms-cv escuchando en puerto ${PORT}`);
});
