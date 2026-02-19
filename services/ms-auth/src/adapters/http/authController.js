import { buildError } from "../../domain/authErrors.js";
import {
	validateLoginPayload,
	validateRegisterPayload,
} from "../../domain/authValidation.js";

const SESSION_PREFIX = "Session ";

const extractSessionId = (req) => {
	const header = req.headers.authorization || "";
	if (!header.startsWith(SESSION_PREFIX)) {
		return null;
	}
	return header.slice(SESSION_PREFIX.length).trim();
};

export const buildAuthController = (authService) => {
	const register = async (req, res) => {
		const payload = req.body;
		const validation = validateRegisterPayload(payload);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}
		const result = await authService.register(payload);
		if (result.error) {
			const error = buildError(result.error);
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(201).json({
			user: sanitizeUser(result.user),
			sessionId: result.sessionId,
		});
	};

	const login = async (req, res) => {
		const validation = validateLoginPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}
		const result = await authService.login(req.body);
		if (result.error) {
			const error = buildError(result.error, result.details);
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({
			user: sanitizeUser(result.user),
			sessionId: result.sessionId,
		});
	};

	const logout = async (req, res) => {
		const sessionId = extractSessionId(req);
		if (!sessionId) {
			const error = buildError("SESSION_REQUIRED");
			return res.status(error.httpStatus).json({ error });
		}
		await authService.logout(sessionId);
		return res.status(200).json({ ok: true });
	};

	const me = async (req, res) => {
		const sessionId = extractSessionId(req);
		if (!sessionId) {
			const error = buildError("SESSION_REQUIRED");
			return res.status(error.httpStatus).json({ error });
		}
		const result = await authService.me(sessionId);
		if (result.error) {
			const error = buildError(result.error);
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ user: sanitizeUser(result.user) });
	};

	return { register, login, logout, me };
};

const sanitizeUser = (user) => ({
	id: user.id,
	email: user.email,
	rol: user.rol,
	primerNombre: user.primerNombre,
	segundoNombre: user.segundoNombre,
	primerApellido: user.primerApellido,
	segundoApellido: user.segundoApellido,
	tipoDocumento: user.tipoDocumento,
	numeroDocumento: user.numeroDocumento,
	subtipoEstudiante: user.subtipoEstudiante,
});
