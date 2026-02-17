import express from "express";
import { buildAuthController } from "./authController.js";

export const buildRoutes = (authService) => {
	const router = express.Router();
	const controller = buildAuthController(authService);

	router.post("/register", controller.register);
	router.post("/login", controller.login);
	router.post("/logout", controller.logout);
	router.get("/me", controller.me);

	return router;
};
