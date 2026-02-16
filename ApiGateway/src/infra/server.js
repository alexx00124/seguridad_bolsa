import cors from "cors";
import express from "express";
import { buildRoutes } from "../adapters/http/routes.js";
import { buildError } from "../domain/gatewayErrors.js";

const PORT = process.env.PORT || 5000;

const services = {
	auth: process.env.MS_AUTH_URL || "http://localhost:6001",
	cv: process.env.MS_CV_URL || "http://localhost:6002",
	jobs: process.env.MS_JOBS_URL || "http://localhost:6003",
	matching: process.env.MS_MATCHING_URL || "http://localhost:6004",
	recommendation: process.env.MS_RECOMMENDATION_URL || "http://localhost:6005",
	scraping: process.env.MS_SCRAPING_URL || "http://localhost:6006",
};

const app = express();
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
app.use(express.json());

app.get("/health", (_req, res) => {
	res.json({ ok: true, service: "api-gateway" });
});

app.use(buildRoutes(services));

app.use((req, res) => {
	const error = buildError("ROUTE_NOT_FOUND", { path: req.originalUrl });
	res.status(error.httpStatus).json({ error });
});

app.listen(PORT, () => {
	console.log(`api-gateway escuchando en puerto ${PORT}`);
});
