import { buildError } from "../../domain/matchingErrors.js";
import { validateMatchingPayload } from "../../domain/matchingValidation.js";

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

export const buildMatchingController = (matchingService) => {

	const create = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const validation = validateMatchingPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}

		const payload = {
			usuarioId: auth.userId,
			hojaVidaId: req.body.hojaVidaId,
			trabajoId: req.body.trabajoId,
			puntaje: Number(req.body.puntaje),
		};
		const match = await matchingService.create(payload);
		return res.status(201).json({ match });
	};

	const getMyMatches = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const items = await matchingService.listByUserId(auth.userId);
		return res.status(200).json({ items });
	};

	const getById = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const match = await matchingService.getById(req.params.id);
		if (!match || match.usuarioId !== auth.userId) {
			const error = buildError("MATCH_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ match });
	};

	const remove = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const match = await matchingService.getById(req.params.id);
		if (!match || match.usuarioId !== auth.userId) {
			const error = buildError("MATCH_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		await matchingService.deleteById(req.params.id);
		return res.status(200).json({ ok: true });
	};

	return { create, getMyMatches, getById, remove };
};
