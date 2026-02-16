import express from "express";
import { buildJobController } from "./jobController.js";

export const buildRoutes = (jobService, sessionRepository) => {
	const router = express.Router();
	const controller = buildJobController(jobService, sessionRepository);

	router.get("/jobs", controller.list);
	router.get("/jobs/:id", controller.getById);

	router.post("/jobs", controller.create);
	router.put("/jobs/:id", controller.update);
	router.delete("/jobs/:id", controller.remove);

	return router;
};
