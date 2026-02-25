import { buildError } from "../../domain/cvErrors.js";
import {
	validateCvEstadoPayload,
	validateCvAnalysisPayload,
	validateCvPayload,
	validateCvReady,
	validateCvVisibilidadPayload,
	normalizeAnalysisSource,
} from "../../domain/cvValidation.js";

const getHeaderValue = (value) =>
	Array.isArray(value) ? value[0] : value;

const SESSION_PREFIX = "Session ";
const ATTACHMENT_TYPES = new Set(["CERTIFICACION", "SOPORTE"]);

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

const getSessionIdFromAuthorization = (req) => {
	const authorization = getHeaderValue(req.headers.authorization);
	if (typeof authorization !== "string") {
		return null;
	}
	if (!authorization.startsWith(SESSION_PREFIX)) {
		return null;
	}
	const sessionId = authorization.slice(SESSION_PREFIX.length).trim();
	return sessionId || null;
};

const resolveAttachmentType = (value) => {
	const normalized = String(value || "").trim().toUpperCase();
	return ATTACHMENT_TYPES.has(normalized) ? normalized : null;
};

const getUserIdFromSession = async (req, sessionRepository) => {
	const fromHeaders = getUserIdFromHeaders(req);
	if (!fromHeaders.error) {
		return fromHeaders;
	}

	const sessionId = getSessionIdFromAuthorization(req);
	if (!sessionId) {
		return { error: buildError("SESSION_REQUIRED") };
	}

	const session = await sessionRepository.findBySessionId(sessionId);
	if (!session || session.revocado || session.expiraEn < new Date()) {
		return { error: buildError("SESSION_INVALID") };
	}

	return { userId: session.usuarioId };
};

export const buildCvController = (cvService, sessionRepository) => {

	const getMyCv = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const cv = await cvService.getByUserId(auth.userId);
		if (!cv) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ cv: serializeCv(cv) });
	};

	const createOrUpdate = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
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
		return res.status(200).json({ cv: serializeCv(cv) });
	};

	const updateEstado = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const validation = validateCvEstadoPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_STATE", validation);
			return res.status(error.httpStatus).json({ error });
		}
		const cv = await cvService.getByUserId(auth.userId);
		if (!cv) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		if (req.body.estado === "LISTA") {
			const readyValidation = validateCvReady(cv);
			if (readyValidation) {
				const error = buildError("CV_NOT_READY", readyValidation);
				return res.status(error.httpStatus).json({ error });
			}
		}
		const updated = await cvService.updateEstado(auth.userId, req.body.estado);
		return res.status(200).json({ cv: serializeCv(updated) });
	};

	const updateVisibilidad = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const validation = validateCvVisibilidadPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_VISIBILITY", validation);
			return res.status(error.httpStatus).json({ error });
		}
		const cv = await cvService.getByUserId(auth.userId);
		if (!cv) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		const updated = await cvService.updateVisibilidad(
			auth.userId,
			req.body.visibleEmpresas,
		);
		return res.status(200).json({ cv: serializeCv(updated) });
	};

	const deleteMyCv = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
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

	const uploadCvPdf = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		if (!req.file) {
			const error = buildError("FILE_REQUIRED");
			return res.status(error.httpStatus).json({ error });
		}
		try {
			const updated = await cvService.uploadCvPdf(auth.userId, req.file);
			if (!updated) {
				const error = buildError("CV_NOT_FOUND");
				return res.status(error.httpStatus).json({ error });
			}
			return res.status(200).json({ cv: serializeCv(updated) });
		} catch (err) {
			if (err?.code === "INVALID_FILE") {
				const error = buildError("INVALID_FILE", { message: err.message });
				return res.status(error.httpStatus).json({ error });
			}
			const error = buildError(
				"INVALID_FILE",
				err?.message ? { message: err.message } : null,
			);
			return res.status(error.httpStatus).json({ error });
		}
	};

	const getCvPdf = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await cvService.getByUserId(auth.userId);
		if (!existing) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		const result = await cvService.getCvPdfUrl(auth.userId);
		if (!result) {
			const error = buildError("FILE_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ url: result.url });
	};

	const getCvPdfContent = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await cvService.getByUserId(auth.userId);
		if (!existing) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		try {
			const result = await cvService.getCvPdfContent(auth.userId);
			if (!result) {
				const error = buildError("FILE_NOT_FOUND");
				return res.status(error.httpStatus).json({ error });
			}
			res.setHeader("Content-Type", result.contentType || "application/pdf");
			res.setHeader("Content-Length", result.contentLength);
			res.setHeader("Cache-Control", "no-store");
			res.setHeader("Pragma", "no-cache");
			res.setHeader("Content-Disposition", "inline; filename=\"cv.pdf\"");
			return res.send(result.buffer);
		} catch (err) {
			const error = buildError("FILE_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
	};

	const deleteCvPdf = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await cvService.getByUserId(auth.userId);
		if (!existing) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		const updated = await cvService.deleteCvPdf(auth.userId);
		if (!updated) {
			const error = buildError("FILE_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ cv: serializeCv(updated) });
	};

	const listAttachments = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const attachments = await cvService.listAttachments(auth.userId);
		return res.status(200).json({
			attachments: attachments.map(serializeAttachment),
		});
	};

	const uploadAttachment = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		if (!req.file) {
			const error = buildError("FILE_REQUIRED");
			return res.status(error.httpStatus).json({ error });
		}
		const tipo = resolveAttachmentType(req.body?.tipo);
		if (!tipo) {
			const error = buildError("INVALID_PAYLOAD", {
				tipo: "Tipo invalido. Use CERTIFICACION o SOPORTE.",
			});
			return res.status(error.httpStatus).json({ error });
		}
		try {
			const created = await cvService.uploadAttachment(auth.userId, req.file, {
				tipo,
			});
			return res.status(200).json({ attachment: serializeAttachment(created) });
		} catch (err) {
			if (err?.code === "INVALID_FILE") {
				const error = buildError("INVALID_FILE", { message: err.message });
				return res.status(error.httpStatus).json({ error });
			}
			const error = buildError(
				"INVALID_FILE",
				err?.message ? { message: err.message } : null,
			);
			return res.status(error.httpStatus).json({ error });
		}
	};

	const getAttachment = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const result = await cvService.getAttachmentUrl(
			auth.userId,
			req.params.id,
		);
		if (!result) {
			const error = buildError("ATTACHMENT_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ url: result.url });
	};

	const getAttachmentContent = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		try {
			const result = await cvService.getAttachmentContent(
				auth.userId,
				req.params.id,
			);
			if (!result) {
				const error = buildError("ATTACHMENT_NOT_FOUND");
				return res.status(error.httpStatus).json({ error });
			}
			res.setHeader(
				"Content-Type",
				result.contentType || "application/octet-stream",
			);
			res.setHeader("Content-Length", result.contentLength);
			res.setHeader("Cache-Control", "no-store");
			res.setHeader("Pragma", "no-cache");
			res.setHeader("Content-Disposition", "inline; filename=\"adjunto\"");
			return res.send(result.buffer);
		} catch (_err) {
			const error = buildError("ATTACHMENT_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
	};

	const deleteAttachment = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const updated = await cvService.deleteAttachment(auth.userId, req.params.id);
		if (!updated) {
			const error = buildError("ATTACHMENT_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ attachment: serializeAttachment(updated) });
	};

	const generateGeneratedPdf = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		try {
			const result = await cvService.generateCvPdf(auth.userId);
			if (!result) {
				const error = buildError("CV_NOT_FOUND");
				return res.status(error.httpStatus).json({ error });
			}
			const urlResult = await cvService.getGeneratedPdfUrl(auth.userId);
			return res.status(200).json({
				url: urlResult?.url ?? null,
				cv: serializeCv(result.cv || urlResult?.cv),
			});
		} catch (err) {
			const error = buildError("PDF_GENERATION_FAILED");
			return res.status(error.httpStatus).json({ error });
		}
	};

	const getGeneratedPdf = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await cvService.getByUserId(auth.userId);
		if (!existing) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		const result = await cvService.getGeneratedPdfUrl(auth.userId);
		if (!result) {
			const error = buildError("FILE_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ url: result.url });
	};

	const getGeneratedPdfContent = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await cvService.getByUserId(auth.userId);
		if (!existing) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		try {
			const result = await cvService.getGeneratedPdfContent(auth.userId);
			if (!result) {
				const error = buildError("FILE_NOT_FOUND");
				return res.status(error.httpStatus).json({ error });
			}
			res.setHeader("Content-Type", result.contentType || "application/pdf");
			res.setHeader("Content-Length", result.contentLength);
			res.setHeader("Cache-Control", "no-store");
			res.setHeader(
				"Content-Disposition",
				"inline; filename=\"cv-generado.pdf\"",
			);
			return res.send(result.buffer);
		} catch (_err) {
			const error = buildError("FILE_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
	};

	const uploadProfileImage = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		if (!req.file) {
			const error = buildError("FILE_REQUIRED");
			return res.status(error.httpStatus).json({ error });
		}
		try {
			const updated = await cvService.uploadProfileImage(auth.userId, req.file);
			if (!updated) {
				const error = buildError("CV_NOT_FOUND");
				return res.status(error.httpStatus).json({ error });
			}
			return res.status(200).json({ cv: serializeCv(updated) });
		} catch (err) {
			if (err?.code === "INVALID_FILE") {
				const error = buildError("INVALID_FILE", { message: err.message });
				return res.status(error.httpStatus).json({ error });
			}
			const error = buildError(
				"INVALID_FILE",
				err?.message ? { message: err.message } : null,
			);
			return res.status(error.httpStatus).json({ error });
		}
	};

	const getProfileImage = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await cvService.getByUserId(auth.userId);
		if (!existing) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		const result = await cvService.getProfileImageUrl(auth.userId);
		if (!result) {
			const error = buildError("FILE_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ url: result.url });
	};

	const getProfileImageContent = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await cvService.getByUserId(auth.userId);
		if (!existing) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		try {
			const result = await cvService.getProfileImageContent(auth.userId);
			if (!result) {
				const error = buildError("FILE_NOT_FOUND");
				return res.status(error.httpStatus).json({ error });
			}
			res.setHeader("Content-Type", result.contentType || "image/png");
			res.setHeader("Content-Length", result.contentLength);
			res.setHeader("Cache-Control", "no-store");
			res.setHeader("Pragma", "no-cache");
			return res.send(result.buffer);
		} catch (err) {
			const error = buildError("FILE_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
	};

	const deleteProfileImage = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await cvService.getByUserId(auth.userId);
		if (!existing) {
			const error = buildError("CV_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		const updated = await cvService.deleteProfileImage(auth.userId);
		if (!updated) {
			const error = buildError("FILE_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ cv: serializeCv(updated) });
	};

	const createAnalysis = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const validation = validateCvAnalysisPayload(req.body || {});
		if (validation) {
			const error = buildError("CV_ANALYSIS_INVALID_SOURCE", validation);
			return res.status(error.httpStatus).json({ error });
		}

		const result = await cvService.createAnalysis(auth.userId, req.body || {});
		if (result?.error) {
			const error = buildError(result.error);
			return res.status(error.httpStatus).json({ error });
		}

		return res.status(202).json({
			analysisId: result.analysis.id,
			status: "queued",
			requestedAt: result.analysis.creadoEn,
		});
	};

	const getAnalysisById = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const analysis = await cvService.getAnalysisById(auth.userId, req.params.analysisId);
		if (!analysis) {
			const error = buildError("CV_ANALYSIS_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json(serializeAnalysis(analysis));
	};

	const getLatestAnalysis = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const source = normalizeAnalysisSource(req.query?.source);
		if (!["internal", "pdf"].includes(source)) {
			const error = buildError("CV_ANALYSIS_INVALID_SOURCE", {
				source: "source debe ser internal o pdf.",
			});
			return res.status(error.httpStatus).json({ error });
		}
		const analysis = await cvService.getLatestAnalysis(auth.userId, source);
		if (!analysis) {
			return res.status(200).json({ exists: false });
		}
		return res.status(200).json({
			exists: true,
			analysisId: analysis.id,
			status: mapAnalysisStatus(analysis.estado),
			completedAt: analysis.finalizadoEn,
			summary: serializeSummary(analysis),
		});
	};

	const rerunAnalysis = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const result = await cvService.rerunAnalysis(auth.userId, req.params.analysisId);
		if (result?.error) {
			const error = buildError(result.error);
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(202).json({
			analysisId: result.analysis.id,
			status: "queued",
			requestedAt: result.analysis.creadoEn,
		});
	};

	const getAnalysisLimits = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const limits = await cvService.getAnalysisLimits(auth.userId);
		return res.status(200).json(limits);
	};

	const getAnalysisHistory = async (req, res) => {
		const auth = await getUserIdFromSession(req, sessionRepository);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const source = req.query?.source
			? normalizeAnalysisSource(req.query.source)
			: null;
		if (source && !["internal", "pdf"].includes(source)) {
			const error = buildError("CV_ANALYSIS_INVALID_SOURCE", {
				source: "source debe ser internal o pdf.",
			});
			return res.status(error.httpStatus).json({ error });
		}
		const page = Number(req.query?.page || 1);
		const limit = Number(req.query?.limit || 10);
		const history = await cvService.getAnalysisHistory(auth.userId, {
			source,
			page,
			limit,
		});
		return res.status(200).json({
			items: history.items.map(serializeAnalysisListItem),
			pagination: {
				page: history.page,
				limit: history.limit,
				total: history.total,
				totalPages: Math.max(1, Math.ceil(history.total / history.limit)),
			},
		});
	};

	return {
		getMyCv,
		createOrUpdate,
		updateEstado,
		updateVisibilidad,
		deleteMyCv,
		uploadCvPdf,
		getCvPdf,
		getCvPdfContent,
		deleteCvPdf,
		listAttachments,
		uploadAttachment,
		getAttachment,
		getAttachmentContent,
		deleteAttachment,
		generateGeneratedPdf,
		getGeneratedPdf,
		getGeneratedPdfContent,
		uploadProfileImage,
		getProfileImage,
		getProfileImageContent,
		deleteProfileImage,
		createAnalysis,
		getAnalysisById,
		getLatestAnalysis,
		rerunAnalysis,
		getAnalysisLimits,
		getAnalysisHistory,
	};
};

const mapPayload = (payload) => {
	const data = {};

	setIfDefined(data, "primerNombre", payload.primerNombre);
	setIfDefined(data, "segundoNombre", payload.segundoNombre);
	setIfDefined(data, "primerApellido", payload.primerApellido);
	setIfDefined(data, "segundoApellido", payload.segundoApellido);

	const nombresUsados =
		payload.primerNombre || payload.segundoNombre || payload.primerApellido;
	if (!nombresUsados && payload.fullName) {
		const parsed = parseFullName(payload.fullName);
		setIfDefined(data, "primerNombre", parsed.primerNombre);
		setIfDefined(data, "segundoNombre", parsed.segundoNombre);
		setIfDefined(data, "primerApellido", parsed.primerApellido);
		setIfDefined(data, "segundoApellido", parsed.segundoApellido);
	}

	setIfDefined(data, "tituloProfesional", payload.tituloProfesional);
	setIfDefined(
		data,
		"resumenProfesional",
		payload.resumenProfesional ?? payload.professionalProfile,
	);
	setIfDefined(data, "telefono", payload.telefono ?? payload.phone);
	setIfDefined(
		data,
		"emailContacto",
		payload.emailContacto ?? payload.correoElectronico,
	);
	setIfDefined(data, "pais", payload.pais);
	setIfDefined(data, "ciudad", payload.ciudad);
	setIfDefined(data, "portafolio", payload.portafolio ?? payload.portfolio);
	if (payload.aniosExperiencia !== undefined) {
		data.aniosExperiencia = Number(payload.aniosExperiencia);
	}
	setIfDefined(data, "nivelEducativo", payload.nivelEducativo);
	setIfDefined(
		data,
		"habilidades",
		payload.habilidades ?? payload.technicalSkills,
	);
	setIfDefined(
		data,
		"habilidadesBlandas",
		payload.habilidadesBlandas ?? payload.softSkills,
	);
	setIfDefined(
		data,
		"experiencia",
		payload.experiencia ?? payload.experiences,
	);
	const referencias = payload.referenciasLaborales ?? payload.laborReferences;
	if (referencias !== undefined) {
		data.referenciasLaborales = referencias;
	}
	setIfDefined(
		data,
		"educacion",
		payload.educacion ?? payload.educations,
	);
	setIfDefined(data, "certificaciones", payload.certificaciones);
	setIfDefined(
		data,
		"proyectos",
		payload.proyectos ?? payload.projects,
	);

	const datosSensibles = buildDatosSensibles(payload);
	if (datosSensibles) {
		data.datosSensibles = datosSensibles;
	}

	return data;
};

const setIfDefined = (data, key, value) => {
	if (value !== undefined) {
		data[key] = value ?? null;
	}
};

const parseFullName = (fullName) => {
	const clean = String(fullName || "").trim().replace(/\s+/g, " ");
	if (!clean) {
		return {
			primerNombre: null,
			segundoNombre: null,
			primerApellido: null,
			segundoApellido: null,
		};
	}
	const parts = clean.split(" ");
	if (parts.length === 1) {
		return {
			primerNombre: parts[0],
			segundoNombre: null,
			primerApellido: null,
			segundoApellido: null,
		};
	}
	if (parts.length === 2) {
		return {
			primerNombre: parts[0],
			segundoNombre: null,
			primerApellido: parts[1],
			segundoApellido: null,
		};
	}
	return {
		primerNombre: parts[0],
		segundoNombre: parts.slice(1, parts.length - 2).join(" ") || null,
		primerApellido: parts[parts.length - 2],
		segundoApellido: parts[parts.length - 1],
	};
};

const buildDatosSensibles = (payload) => {
	const base = payload?.datosSensibles && typeof payload.datosSensibles === "object"
		? payload.datosSensibles
		: {};
	let hasValue = false;
	const datos = { ...base };
	if (payload?.tipoDocumento !== undefined) {
		datos.tipoDocumento = payload.tipoDocumento ?? null;
		hasValue = true;
	}
	if (payload?.numeroDocumento !== undefined) {
		datos.numeroDocumento = payload.numeroDocumento ?? null;
		hasValue = true;
	}
	return hasValue ? datos : null;
};

const buildFullName = (cv) =>
	[cv?.primerNombre, cv?.segundoNombre, cv?.primerApellido, cv?.segundoApellido]
		.filter((value) => value && String(value).trim())
		.join(" ")
		.trim();

const serializeCv = (cv) => {
	if (!cv) {
		return cv;
	}
	const {
		datosSensibles,
		cvPdfKey,
		cvPdfMime,
		cvPdfSize,
		generatedPdfKey,
		generatedPdfMime,
		generatedPdfSize,
		generatedPdfUpdatedAt,
		profileImageKey,
		profileImageMime,
		profileImageSize,
		...rest
	} = cv;
	return {
		...rest,
		hasCvPdf: Boolean(cvPdfKey),
		cvPdfMime: cvPdfMime ?? null,
		cvPdfSize: cvPdfSize ?? null,
		hasGeneratedPdf: Boolean(generatedPdfKey),
		generatedPdfMime: generatedPdfMime ?? null,
		generatedPdfSize: generatedPdfSize ?? null,
		generatedPdfUpdatedAt: generatedPdfUpdatedAt ?? null,
		hasProfileImage: Boolean(profileImageKey),
		profileImageMime: profileImageMime ?? null,
		profileImageSize: profileImageSize ?? null,
		fullName: buildFullName(cv),
		phone: cv.telefono ?? null,
		correoElectronico: cv.emailContacto ?? null,
		portfolio: cv.portafolio ?? null,
		professionalProfile: cv.resumenProfesional ?? null,
		technicalSkills: cv.habilidades ?? null,
		habilidadesBlandas: cv.habilidadesBlandas ?? null,
		softSkills: cv.habilidadesBlandas ?? null,
		experiences: cv.experiencia ?? null,
		educations: cv.educacion ?? null,
		projects: cv.proyectos ?? null,
		tipoDocumento: datosSensibles?.tipoDocumento ?? null,
		numeroDocumento: datosSensibles?.numeroDocumento ?? null,
	};
};

const serializeAttachment = (attachment) => {
	if (!attachment) {
		return attachment;
	}
	const { storageKey, storageBucket, ...rest } = attachment;
	return rest;
};

const mapAnalysisStatus = (status) => {
	if (status === "PROCESANDO") {
		return "processing";
	}
	if (status === "COMPLETADO") {
		return "completed";
	}
	if (status === "FALLIDO") {
		return "failed";
	}
	return "processing";
};

const mapAnalysisSource = (source) => {
	if (source === "PDF") {
		return "pdf";
	}
	return "internal";
};

const toNumber = (value) => (value === null || value === undefined ? null : Number(value));

const serializeSummary = (analysis) => {
	const resumen = analysis?.resumen;
	if (resumen && typeof resumen === "object") {
		return {
			completenessScore: toNumber(resumen.completenessScore),
			qualityScore: toNumber(resumen.qualityScore),
			overallLabel: resumen.overallLabel || null,
		};
	}
	if (
		analysis?.puntajeCompletitud === null &&
		analysis?.puntajeCalidad === null
	) {
		return null;
	}
	return {
		completenessScore: toNumber(analysis?.puntajeCompletitud),
		qualityScore: toNumber(analysis?.puntajeCalidad),
		overallLabel: null,
	};
};

const serializeAnalysisListItem = (analysis) => ({
	analysisId: analysis.id,
	source: mapAnalysisSource(analysis.fuente),
	status: mapAnalysisStatus(analysis.estado),
	createdAt: analysis.creadoEn,
	completedAt: analysis.finalizadoEn,
	summary: serializeSummary(analysis),
});

const serializeAnalysis = (analysis) => ({
	analysisId: analysis.id,
	status: mapAnalysisStatus(analysis.estado),
	createdAt: analysis.creadoEn,
	completedAt: analysis.finalizadoEn,
	summary: serializeSummary(analysis),
	extraction: analysis.extraccion || null,
	sections: Array.isArray(analysis.secciones) ? analysis.secciones : [],
	ats: analysis.ats || {
		presentKeywords: [],
		missingKeywords: [],
		suggestedKeywords: [],
	},
	error:
		analysis.estado === "FALLIDO"
			? {
				code: analysis.errorCode || "CV_ANALYSIS_FAILED",
				message: "No fue posible completar el analisis de CV.",
				details: analysis.errorDetalle || null,
			}
			: null,
});
