import express from "express";
import { buildRecommendationController } from "./recommendationController.js";

export const buildRoutes = (recommendationService, sessionRepository) => {
	const router = express.Router();
	const controller = buildRecommendationController(
		recommendationService,
		sessionRepository
	);

	router.post("/recommendations", controller.create);
	router.get("/recommendations/me", controller.getMyRecommendations);
	router.get("/recommendations/:id", controller.getById);
	router.put("/recommendations/:id", controller.update);
	router.delete("/recommendations/:id", controller.remove);

	return router;
};
