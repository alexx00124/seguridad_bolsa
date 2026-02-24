import cors from "cors";
import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { buildError } from "../domain/gatewayErrors.js";

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

const parseBoolean = (value, fallback = false) => {
	if (value === undefined || value === null || value === "") {
		return fallback;
	}
	return String(value).toLowerCase() === "true";
};

const ENFORCE_HTTPS = parseBoolean(
	process.env.ENFORCE_HTTPS,
	NODE_ENV === "production",
);

const services = {
	auth: process.env.MS_AUTH_URL || "http://localhost:6001",
	cv: process.env.MS_CV_URL || "http://localhost:6002",
	jobs: process.env.MS_JOBS_URL || "http://localhost:6003",
	matching: process.env.MS_MATCHING_URL || "http://localhost:6004",
	recommendation: process.env.MS_RECOMMENDATION_URL || "http://localhost:6005",
	scraping: process.env.MS_SCRAPING_URL || "http://localhost:6006",
};

const app = express();
if (ENFORCE_HTTPS || parseBoolean(process.env.TRUST_PROXY, false)) {
	app.set("trust proxy", 1);
}

const allowedOrigins = (process.env.FRONTEND_URLS || "http://localhost:5173")
	.split(",")
	.map((origin) => origin.trim())
	.filter(Boolean);

app.use(
	cors({
		origin: (origin, callback) => {
			if (!origin || allowedOrigins.includes(origin)) {
				return callback(null, true);
			}
			return callback(new Error("Origen no permitido por CORS"));
		},
		methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
		allowedHeaders: ["Content-Type", "Authorization"],
		credentials: false,
	})
);

app.use((req, res, next) => {
	if (!ENFORCE_HTTPS) {
		return next();
	}

	const forwardedProto = req.headers["x-forwarded-proto"];
	const forwardedProtoValue = Array.isArray(forwardedProto)
		? forwardedProto[0]
		: forwardedProto;
	const isHttps =
		req.secure ||
		(typeof forwardedProtoValue === "string" &&
			forwardedProtoValue.split(",")[0].trim().toLowerCase() === "https");

	if (isHttps) {
		res.setHeader(
			"Strict-Transport-Security",
			"max-age=31536000; includeSubDomains",
		);
		return next();
	}

	if (req.method === "GET" || req.method === "HEAD") {
		const host = req.headers.host;
		if (host) {
			return res.redirect(308, `https://${host}${req.originalUrl}`);
		}
	}

	const error = buildError("INSECURE_TRANSPORT");
	return res.status(error.httpStatus).json({ error });
});

app.get("/health", (_req, res) => {
	res.json({ ok: true, service: "api-gateway" });
});

// Crear proxy para cada servicio
const createServiceProxy = (target) =>
	createProxyMiddleware({
		target,
		changeOrigin: true,
		timeout: 30000,
		proxyTimeout: 30000,
		pathRewrite: (_path, req) => req.originalUrl,
		onError: (err, req, res) => {
			console.error(`Proxy error for ${req.originalUrl}:`, err.message);
			const error = buildError("UPSTREAM_UNAVAILABLE", { service: target });
			res.status(502).json({ error });
		},
	});

// Rutas de proxy para cada microservicio
if (services.auth) {
	app.use("/auth", createServiceProxy(services.auth));
}
if (services.cv) {
	app.use("/cv", createServiceProxy(services.cv));
}
if (services.jobs) {
	app.use("/jobs", createServiceProxy(services.jobs));
}
if (services.matching) {
	app.use("/matching", createServiceProxy(services.matching));
}
if (services.recommendation) {
	app.use("/recommendations", createServiceProxy(services.recommendation));
}
if (services.scraping) {
	app.use("/scraping", createServiceProxy(services.scraping));
}

// 404 para rutas no encontradas
app.use((req, res) => {
	const error = buildError("ROUTE_NOT_FOUND", { path: req.originalUrl });
	res.status(error.httpStatus).json({ error });
});

app.listen(PORT, () => {
	console.log(`api-gateway escuchando en puerto ${PORT}`);
});

