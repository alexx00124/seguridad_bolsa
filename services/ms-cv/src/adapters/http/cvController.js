import { buildError } from "../../domain/cvErrors.js";
import { validateCvPayload } from "../../domain/cvValidation.js";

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

export const buildCvController = (cvService) => {

	const getMyCv = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const cv = await cvService.getByUserId(auth.userId);
		if (!cv) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ cv });
	};

	const createOrUpdate = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const validation = validateCvPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}

		const payload = mapPayload(req.body);
		const cv = await cvService.createOrUpdate(auth.userId, payload);
		return res.status(200).json({ cv });
	};

	const deleteMyCv = async (req, res) => {
		const auth = getUserIdFromHeaders(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await cvService.getByUserId(auth.userId);
		if (!existing) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		await cvService.deleteByUserId(auth.userId);
		return res.status(200).json({ ok: true });
	};

	return { getMyCv, createOrUpdate, deleteMyCv };
};

const mapPayload = (payload) => ({
	tituloProfesional: payload.tituloProfesional ?? null,
	resumenProfesional: payload.resumenProfesional ?? null,
	telefono: payload.telefono ?? null,
	emailContacto: payload.emailContacto ?? null,
	pais: payload.pais ?? null,
	ciudad: payload.ciudad ?? null,
	portafolio: payload.portafolio ?? null,
	aniosExperiencia:
		payload.aniosExperiencia !== undefined
			? Number(payload.aniosExperiencia)
			: null,
	nivelEducativo: payload.nivelEducativo ?? null,
	habilidades: payload.habilidades ?? null,
	experiencia: payload.experiencia ?? null,
	educacion: payload.educacion ?? null,
	certificaciones: payload.certificaciones ?? null,
	proyectos: payload.proyectos ?? null,
});
