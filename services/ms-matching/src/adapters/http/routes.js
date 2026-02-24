import express from "express";
import { buildMatchingController } from "./matchingController.js";

export const buildRoutes = (matchingService) => {
	const router = express.Router();
	const controller = buildMatchingController(matchingService);

	router.post("/matching", controller.create);
	router.get("/matching/me", controller.getMyMatches);
	router.get("/matching/:id", controller.getById);
	router.delete("/matching/:id", controller.remove);

	return router;
};
