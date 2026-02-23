import { buildError } from "../../domain/authErrors.js";
import {
	validateLoginPayload,
	validateRegisterPayload,
	validateForgotPasswordPayload,
	validateResetPasswordPayload,
} from "../../domain/authValidation.js";

const SESSION_PREFIX = "Session ";

const extractSessionId = (req) => {
	const header = req.headers.authorization || "";
	if (!header.startsWith(SESSION_PREFIX)) {
		return null;
	}
	return header.slice(SESSION_PREFIX.length).trim();
};

const getClientIp = (req) => {
	const forwarded = req.headers["x-forwarded-for"];
	if (typeof forwarded === "string" && forwarded.trim()) {
		return forwarded.split(",")[0].trim();
	}
	return req.ip;
};

const getUserAgent = (req) =>
	(typeof req.headers["user-agent"] === "string"
		? req.headers["user-agent"]
		: null);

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
		const result = await authService.login({
			...req.body,
			ip: getClientIp(req),
			userAgent: getUserAgent(req),
		});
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

	const forgotPassword = async (req, res) => {
		const validation = validateForgotPasswordPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}
		await authService.forgotPassword(req.body.email);
		return res.status(200).json({
			message: "Si el correo existe, recibiras un enlace de recuperacion.",
		});
	};

	const resetPassword = async (req, res) => {
		const validation = validateResetPasswordPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}
		const result = await authService.resetPassword(req.body);
		if (result.error) {
			const error = buildError(result.error);
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({
			message: "Contraseña actualizada correctamente.",
		});
	};

	const keepAlive = async (req, res) => {
		const sessionId = extractSessionId(req);
		if (!sessionId) {
			const error = buildError("SESSION_REQUIRED");
			return res.status(error.httpStatus).json({ error });
		}
		const result = await authService.keepAlive(sessionId);
		if (result.error) {
			const error = buildError(result.error);
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ ok: true, expiraEn: result.expiraEn });
	};

	const introspect = async (req, res) => {
		const sessionId = extractSessionId(req);
		if (!sessionId) {
			const error = buildError("SESSION_REQUIRED");
			return res.status(error.httpStatus).json({ error });
		}
		const result = await authService.introspect(sessionId);
		if (result.error) {
			const error = buildError(result.error);
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ user: sanitizeUser(result.user) });
	};

	return {
		register,
		login,
		logout,
		me,
		forgotPassword,
		resetPassword,
		keepAlive,
		introspect,
	};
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
