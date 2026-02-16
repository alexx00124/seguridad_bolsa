import { buildError } from "../../domain/matchingErrors.js";
import { validateMatchingPayload } from "../../domain/matchingValidation.js";

const SESSION_PREFIX = "Session ";

const extractSessionId = (req) => {
	const header = req.headers.authorization || "";
	if (!header.startsWith(SESSION_PREFIX)) {
		return null;
	}
	return header.slice(SESSION_PREFIX.length).trim();
};

export const buildMatchingController = (matchingService, sessionRepository) => {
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
		const validation = validateMatchingPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}

		const payload = {
			usuarioId: auth.session.usuarioId,
			hojaVidaId: req.body.hojaVidaId,
			trabajoId: req.body.trabajoId,
			puntaje: Number(req.body.puntaje),
		};
		const match = await matchingService.create(payload);
		return res.status(201).json({ match });
	};

	const getMyMatches = async (req, res) => {
		const auth = await getSession(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const items = await matchingService.listByUserId(auth.session.usuarioId);
		return res.status(200).json({ items });
	};

	const getById = async (req, res) => {
		const auth = await getSession(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const match = await matchingService.getById(req.params.id);
		if (!match || match.usuarioId !== auth.session.usuarioId) {
			const error = buildError("MATCH_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ match });
	};

	const remove = async (req, res) => {
		const auth = await getSession(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const match = await matchingService.getById(req.params.id);
		if (!match || match.usuarioId !== auth.session.usuarioId) {
			const error = buildError("MATCH_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		await matchingService.deleteById(req.params.id);
		return res.status(200).json({ ok: true });
	};

	return { create, getMyMatches, getById, remove };
};
