import express from "express";
import { buildCvController } from "./cvController.js";

export const buildRoutes = (cvService, sessionRepository) => {
	const router = express.Router();
	const controller = buildCvController(cvService, sessionRepository);

	router.get("/cv/me", controller.getMyCv);
	router.put("/cv", controller.createOrUpdate);
	router.patch("/cv/estado", controller.updateEstado);
	router.patch("/cv/visibilidad", controller.updateVisibilidad);
	router.delete("/cv", controller.deleteMyCv);

	return router;
};
