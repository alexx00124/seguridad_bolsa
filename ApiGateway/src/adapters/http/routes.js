import express from "express";
import { createClient, forwardRequest } from "./proxyClient.js";

const buildProxy = (client) => async (req, res) => {
	const path = req.originalUrl;
	const result = await forwardRequest({ client, req, path });
	return res.status(result.status).json(result.data);
};

export const buildRoutes = (services) => {
	const router = express.Router();

	if (services.auth) {
		const client = createClient(services.auth);
		router.use("/auth", buildProxy(client));
	}
	if (services.cv) {
		const client = createClient(services.cv);
		router.use("/cv", buildProxy(client));
	}
	if (services.jobs) {
		const client = createClient(services.jobs);
		router.use("/jobs", buildProxy(client));
	}
	if (services.matching) {
		const client = createClient(services.matching);
		router.use("/matching", buildProxy(client));
	}
	if (services.recommendation) {
		const client = createClient(services.recommendation);
		router.use("/recommendations", buildProxy(client));
	}
	if (services.scraping) {
		const client = createClient(services.scraping);
		router.use("/scraping", buildProxy(client));
	}

	return router;
};
