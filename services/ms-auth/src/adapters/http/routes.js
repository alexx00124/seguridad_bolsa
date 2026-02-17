import express from "express";
import { buildAuthController } from "./authController.js";

export const buildRoutes = (authService) => {
	const router = express.Router();
	const controller = buildAuthController(authService);

	router.post("/auth/register", controller.register);
	router.post("/auth/login", controller.login);
	router.post("/auth/logout", controller.logout);
	router.get("/auth/me", controller.me);

	return router;
};
