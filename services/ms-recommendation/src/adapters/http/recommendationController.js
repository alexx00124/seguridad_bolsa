import { buildError } from "../../domain/recommendationErrors.js";
import { validateRecommendationPayload } from "../../domain/recommendationValidation.js";

const getHeaderValue = (value) =>
	Array.isArray(value) ? value[0] : value;

const hasValidGatewaySecret = (req) => {
	const requiredSecret = process.env.GATEWAY_AUTH_SECRET;
	if (!requiredSecret) {
		return true;
	}
	const provided = getHeaderValue(req.headers["x-gateway-auth"]);
	return provided === requiredSecret;
};

const getUserIdFromHeaders = (req) => {
	const userId = getHeaderValue(req.headers["x-user-id"]);
	if (!userId) {
		return { error: buildError("SESSION_REQUIRED") };
	}
	if (!hasValidGatewaySecret(req)) {
		return { error: buildError("SESSION_INVALID") };
	}
	return { userId };
};

export const buildRecommendationController = (recommendationService) => {

	const create = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const validation = validateRecommendationPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}

		const payload = {
			usuarioId: auth.userId,
			analisisCoincidenciaId: req.body.analisisCoincidenciaId,
			planEstudio: req.body.planEstudio,
			recursos: req.body.recursos ?? null,
			duracionSemanas:
				req.body.duracionSemanas !== undefined
					? Number(req.body.duracionSemanas)
					: null,
			fechaCreacion: new Date(),
		};

		const recommendation = await recommendationService.create(payload);
		return res.status(201).json({ recommendation });
	};

	const getMyRecommendations = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const items = await recommendationService.listByUserId(auth.userId);
		return res.status(200).json({ items });
	};

	const getById = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const recommendation = await recommendationService.getById(req.params.id);
		if (!recommendation || recommendation.usuarioId !== auth.userId) {
			const error = buildError("RECOMMENDATION_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ recommendation });
	};

	const update = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const validation = validateRecommendationPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}
		const existing = await recommendationService.getById(req.params.id);
		if (!existing || existing.usuarioId !== auth.session.usuarioId) {
			const error = buildError("RECOMMENDATION_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		const payload = {
			analisisCoincidenciaId: req.body.analisisCoincidenciaId,
			planEstudio: req.body.planEstudio,
			recursos: req.body.recursos ?? null,
			duracionSemanas:
				req.body.duracionSemanas !== undefined
					? Number(req.body.duracionSemanas)
					: null,
		};
		const recommendation = await recommendationService.update(req.params.id, payload);
		return res.status(200).json({ recommendation });
	};

	const remove = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await recommendationService.getById(req.params.id);
		if (!existing || existing.usuarioId !== auth.userId) {
			const error = buildError("RECOMMENDATION_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		await recommendationService.delete(req.params.id);
		return res.status(200).json({ ok: true });
	};

	return { create, getMyRecommendations, getById, update, remove };
};
