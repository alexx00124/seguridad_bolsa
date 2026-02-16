import { buildError } from "../../domain/recommendationErrors.js";
import { validateRecommendationPayload } from "../../domain/recommendationValidation.js";

const SESSION_PREFIX = "Session ";

const extractSessionId = (req) => {
	const header = req.headers.authorization || "";
	if (!header.startsWith(SESSION_PREFIX)) {
		return null;
	}
	return header.slice(SESSION_PREFIX.length).trim();
};

export const buildRecommendationController = (recommendationService, sessionRepository) => {
	const getSession = async (req) => {
		const sessionId = extractSessionId(req);
		if (!sessionId) {
			return { error: buildError("SESSION_REQUIRED") };
		}
		const session = await sessionRepository.findBySessionId(sessionId);
		if (!session || session.revocado || session.expiraEn < new Date()) {
			return { error: buildError("SESSION_INVALID") };
		}
		return { session };
	};

	const create = async (req, res) => {
		const auth = await getSession(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const validation = validateRecommendationPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}

		const payload = {
			usuarioId: auth.session.usuarioId,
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
		const auth = await getSession(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const items = await recommendationService.listByUserId(auth.session.usuarioId);
		return res.status(200).json({ items });
	};

	const getById = async (req, res) => {
		const auth = await getSession(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const recommendation = await recommendationService.getById(req.params.id);
		if (!recommendation || recommendation.usuarioId !== auth.session.usuarioId) {
			const error = buildError("RECOMMENDATION_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ recommendation });
	};

	const update = async (req, res) => {
		const auth = await getSession(req);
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
		const auth = await getSession(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await recommendationService.getById(req.params.id);
		if (!existing || existing.usuarioId !== auth.session.usuarioId) {
			const error = buildError("RECOMMENDATION_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		await recommendationService.delete(req.params.id);
		return res.status(200).json({ ok: true });
	};

	return { create, getMyRecommendations, getById, update, remove };
};
