import express from "express";
import { createClient, forwardRequest } from "./proxyClient.js";
import { buildError } from "../../domain/gatewayErrors.js";

const buildAuthHeaders = (user) => {
	if (!user) {
		return {};
	}
	const headers = {
		"x-user-id": user.id,
		"x-user-rol": user.rol,
	};
	if (user.subtipoEstudiante) {
		headers["x-user-subtipo"] = user.subtipoEstudiante;
	}
	const gatewaySecret = process.env.GATEWAY_AUTH_SECRET;
	if (gatewaySecret) {
		headers["x-gateway-auth"] = gatewaySecret;
	}
	return headers;
};

const buildAuthMiddleware = (authClient) => async (req, res, next) => {
	const path = req.path || "";
	if (req.method === "OPTIONS") {
		return next();
	}
	if (path.startsWith("/auth") || path.startsWith("/health")) {
		return next();
	}

	const authHeader = req.headers.authorization || "";
	if (!authHeader) {
		const error = buildError("SESSION_REQUIRED");
		return res.status(error.httpStatus).json({ error });
	}

	try {
		const response = await authClient.request({
			url: "/auth/introspect",
			method: "post",
			headers: { Authorization: authHeader },
			validateStatus: () => true,
		});

		if (response.status !== 200) {
			if (response.status === 401) {
				const error = buildError("SESSION_INVALID");
				return res.status(error.httpStatus).json({ error });
			}
			return res.status(response.status).json(response.data);
		}

		req.authContext = {
			user: response.data?.user,
		};

		return next();
	} catch (error) {
		const status = error.response?.status || 502;
		const data =
			error.response?.data ||
			{ error: { code: "UPSTREAM_UNAVAILABLE", message: "Error comunicando con ms-auth.", httpStatus: 502 } };
		return res.status(status).json(data);
	}
};

const buildProxy = (client) => async (req, res) => {
	const path = req.originalUrl;
	const extraHeaders = buildAuthHeaders(req.authContext?.user);
	const result = await forwardRequest({ client, req, path, extraHeaders });
	return res.status(result.status).json(result.data);
};

export const buildRoutes = (services) => {
	const router = express.Router();
	const authClient = services.auth ? createClient(services.auth) : null;

	if (authClient) {
		router.use(buildAuthMiddleware(authClient));
	}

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
