import express from "express";
import multer from "multer";
import { buildError } from "../../domain/cvErrors.js";
import { s3Limits } from "../../infra/s3Storage.js";
import { buildCvController } from "./cvController.js";

export const buildRoutes = (cvService, sessionRepository) => {
	const router = express.Router();
	const controller = buildCvController(cvService, sessionRepository);
	const storage = multer.memoryStorage();
	const uploadPdf = multer({
		storage,
		limits: { fileSize: s3Limits.MAX_PDF_SIZE_BYTES },
	});
	const uploadProfileImage = multer({
		storage,
		limits: { fileSize: s3Limits.MAX_PROFILE_IMAGE_SIZE_BYTES },
	});
	const uploadAttachment = multer({
		storage,
		limits: { fileSize: s3Limits.MAX_ATTACHMENT_SIZE_BYTES },
	});

	router.get("/cv/me", controller.getMyCv);
	router.put("/cv", controller.createOrUpdate);
	router.patch("/cv/estado", controller.updateEstado);
	router.patch("/cv/visibilidad", controller.updateVisibilidad);
	router.delete("/cv", controller.deleteMyCv);
	router.post("/cv/analysis", controller.createAnalysis);
	router.get("/cv/analysis/latest", controller.getLatestAnalysis);
	router.get("/cv/analysis/history", controller.getAnalysisHistory);
	router.get("/cv/analysis/limits/me", controller.getAnalysisLimits);
	router.get("/cv/analysis/:analysisId", controller.getAnalysisById);
	router.post("/cv/analysis/:analysisId/rerun", controller.rerunAnalysis);

	router.post("/cv/pdf", uploadPdf.single("file"), controller.uploadCvPdf);
	router.get("/cv/pdf", controller.getCvPdf);
	router.get("/cv/pdf/download", controller.getCvPdfContent);
	router.delete("/cv/pdf", controller.deleteCvPdf);

	router.get("/cv/attachments", controller.listAttachments);
	router.post(
		"/cv/attachments",
		uploadAttachment.single("file"),
		controller.uploadAttachment,
	);
	router.get("/cv/attachments/:id", controller.getAttachment);
	router.get("/cv/attachments/:id/download", controller.getAttachmentContent);
	router.delete("/cv/attachments/:id", controller.deleteAttachment);

	router.post("/cv/pdf/generated", controller.generateGeneratedPdf);
	router.get("/cv/pdf/generated", controller.getGeneratedPdf);
	router.get("/cv/pdf/generated/download", controller.getGeneratedPdfContent);

	router.post(
		"/cv/profile-image",
		uploadProfileImage.single("file"),
		controller.uploadProfileImage,
	);
	router.get("/cv/profile-image", controller.getProfileImage);
	router.get("/cv/profile-image/download", controller.getProfileImageContent);
	router.delete("/cv/profile-image", controller.deleteProfileImage);

	router.use((err, _req, res, _next) => {
		if (err?.code === "LIMIT_FILE_SIZE") {
			const error = buildError("INVALID_FILE", {
				message: "El archivo supera el tamaño permitido.",
			});
			return res.status(error.httpStatus).json({ error });
		}
		const error = buildError(
			"INVALID_FILE",
			err?.message ? { message: err.message } : null,
		);
		return res.status(error.httpStatus).json({ error });
	});

	return router;
};
