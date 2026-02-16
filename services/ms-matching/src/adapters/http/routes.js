import express from "express";
import { buildMatchingController } from "./matchingController.js";

export const buildRoutes = (matchingService, sessionRepository) => {
	const router = express.Router();
	const controller = buildMatchingController(matchingService, sessionRepository);

	router.post("/matching", controller.create);
	router.get("/matching/me", controller.getMyMatches);
	router.get("/matching/:id", controller.getById);
	router.delete("/matching/:id", controller.remove);

	return router;
};
