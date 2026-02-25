import { createHash, randomUUID } from "node:crypto";
import { analyzeCvRuleBased } from "../domain/cvAnalysisEngine.js";

const PDF_TEMPLATE_VERSION = "v4";

export class CvService {
	constructor(
		cvRepository,
		fileStorage,
		cvExtractor,
		pdfRenderer,
		cvAttachmentRepository,
		cvAuditRepository,
		cvAnalysisRepository,
	) {
		this.cvRepository = cvRepository;
		this.fileStorage = fileStorage;
		this.cvExtractor = cvExtractor;
		this.pdfRenderer = pdfRenderer;
		this.cvAttachmentRepository = cvAttachmentRepository;
		this.cvAuditRepository = cvAuditRepository;
		this.cvAnalysisRepository = cvAnalysisRepository;
	}

	async getByUserId(userId) {
		return this.cvRepository.findByUserId(userId);
	}

	async createOrUpdate(userId, payload) {
		const existing = await this.cvRepository.findByUserIdIncludingDeleted(userId);
		if (existing) {
			const mergedPayload = mergeDatosSensibles(existing, payload);
			if (existing.eliminadoEn) {
				const restored = await this.cvRepository.restoreByUserId(
					userId,
					mergedPayload,
				);
				await this.recordAudit("UPDATE", userId, restored, {
					operation: "RESTORE",
					fields: Object.keys(payload || {}),
				});
				return restored;
			}
			const updated = await this.cvRepository.updateByUserId(
				userId,
				mergedPayload,
			);
			await this.recordAudit("UPDATE", userId, updated, {
				operation: "UPDATE",
				fields: Object.keys(payload || {}),
			});
			return updated;
		}
		const created = await this.cvRepository.create({
			usuarioId: userId,
			estado: "BORRADOR",
			visibleEmpresas: false,
			activa: true,
			...payload,
		});
		await this.recordAudit("CREATE", userId, created, {
			operation: "CREATE",
			fields: Object.keys(payload || {}),
		});
		return created;
	}

	async updateEstado(userId, estado) {
		const updated = await this.cvRepository.updateEstadoByUserId(userId, estado);
		await this.recordAudit("UPDATE", userId, updated, {
			operation: "UPDATE_ESTADO",
			estado,
		});
		return updated;
	}

	async updateVisibilidad(userId, visibleEmpresas) {
		const updated = await this.cvRepository.updateVisibilidadByUserId(
			userId,
			visibleEmpresas,
		);
		await this.recordAudit("UPDATE", userId, updated, {
			operation: "UPDATE_VISIBILIDAD",
			visibleEmpresas,
		});
		return updated;
	}

	async deleteByUserId(userId) {
		const deleted = await this.cvRepository.softDeleteByUserId(userId);
		await this.recordAudit("DELETE", userId, deleted, {
			operation: "DELETE",
		});
		return deleted;
	}

	async uploadCvPdf(userId, file) {
		const existing = await this.cvRepository.findByUserIdIncludingDeleted(userId);
		if (!existing) {
			await this.cvRepository.create({
				usuarioId: userId,
				estado: "BORRADOR",
				visibleEmpresas: false,
				activa: true,
			});
		} else if (existing.eliminadoEn) {
			await this.cvRepository.restoreByUserId(userId, {});
		}
		const result = await this.fileStorage.uploadCvPdf(userId, file);
		const extracted = await this.cvExtractor.extractFromPdf(file?.buffer);
		const merged = mergeExtracted(
			existing || (await this.cvRepository.findByUserId(userId)),
			extracted,
		);
		const updated = await this.cvRepository.updateByUserId(userId, {
			...merged,
			cvPdfKey: result.key,
			cvPdfMime: result.mime,
			cvPdfSize: result.size,
		});
		await this.recordAudit("UPDATE", userId, updated, {
			operation: "UPLOAD_CV_PDF",
		});
		return updated;
	}

	async getCvPdfUrl(userId) {
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv || !cv.cvPdfKey) {
			return null;
		}
		const url = await this.fileStorage.getCvPdfUrl(cv.cvPdfKey);
		return { url, cv };
	}

	async getCvPdfContent(userId) {
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv || !cv.cvPdfKey) {
			return null;
		}
		const content = await this.fileStorage.getCvPdfContent(cv.cvPdfKey);
		return { ...content, cv };
	}

	async deleteCvPdf(userId) {
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv || !cv.cvPdfKey) {
			return null;
		}
		await this.fileStorage.deleteCvPdf(cv.cvPdfKey);
		const updated = await this.cvRepository.updateByUserId(userId, {
			cvPdfKey: null,
			cvPdfMime: null,
			cvPdfSize: null,
		});
		await this.recordAudit("UPDATE", userId, updated, {
			operation: "DELETE_CV_PDF",
		});
		return updated;
	}

	async generateCvPdf(userId) {
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv) {
			return null;
		}
		const includeSensitive = !cv.visibleEmpresas;
	const snapshot = buildPdfSnapshot(cv, includeSensitive);
		const hash = hashSnapshot(snapshot);
		if (cv.generatedPdfKey && cv.generatedPdfHash === hash) {
			return { cv, cached: true };
		}
		let profileImage = null;
		if (cv.profileImageKey) {
			try {
				profileImage = await this.fileStorage.getProfileImageContent(
					cv.profileImageKey,
				);
			} catch (_error) {
				profileImage = null;
			}
		}
		const rendered = await this.pdfRenderer.renderCv(snapshot, {
			includeSensitive,
			profileImageBuffer: profileImage?.buffer,
			profileImageMime: profileImage?.contentType,
		});
		const previousKey = cv.generatedPdfKey;
		const stored = await this.fileStorage.uploadGeneratedPdf(
			userId,
			hash,
			rendered.buffer,
		);
		const updated = await this.cvRepository.updateByUserId(userId, {
			generatedPdfKey: stored.key,
			generatedPdfMime: stored.mime,
			generatedPdfSize: stored.size,
			generatedPdfHash: hash,
			generatedPdfUpdatedAt: new Date(),
		});
		if (previousKey && previousKey !== stored.key) {
			try {
				await this.fileStorage.deleteGeneratedPdf(previousKey);
			} catch (_error) {}
		}
		return { cv: updated, cached: false };
	}

	async getGeneratedPdfUrl(userId) {
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv || !cv.generatedPdfKey) {
			return null;
		}
		const url = await this.fileStorage.getGeneratedPdfUrl(cv.generatedPdfKey);
		return { url, cv };
	}

	async getGeneratedPdfContent(userId) {
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv || !cv.generatedPdfKey) {
			return null;
		}
		const content = await this.fileStorage.getGeneratedPdfContent(
			cv.generatedPdfKey,
		);
		return { ...content, cv };
	}

	async uploadProfileImage(userId, file) {
		const existing = await this.cvRepository.findByUserIdIncludingDeleted(userId);
		if (!existing) {
			await this.cvRepository.create({
				usuarioId: userId,
				estado: "BORRADOR",
				visibleEmpresas: false,
				activa: true,
			});
		} else if (existing.eliminadoEn) {
			await this.cvRepository.restoreByUserId(userId, {});
		}
		const result = await this.fileStorage.uploadProfileImage(userId, file);
		const updated = await this.cvRepository.updateByUserId(userId, {
			profileImageKey: result.key,
			profileImageMime: result.mime,
			profileImageSize: result.size,
		});
		await this.recordAudit("UPDATE", userId, updated, {
			operation: "UPLOAD_PROFILE_IMAGE",
		});
		return updated;
	}

	async getProfileImageUrl(userId) {
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv || !cv.profileImageKey) {
			return null;
		}
		const url = await this.fileStorage.getProfileImageUrl(cv.profileImageKey);
		return { url, cv };
	}

	async getProfileImageContent(userId) {
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv || !cv.profileImageKey) {
			return null;
		}
		const content = await this.fileStorage.getProfileImageContent(cv.profileImageKey);
		return { ...content, cv };
	}

	async deleteProfileImage(userId) {
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv || !cv.profileImageKey) {
			return null;
		}
		await this.fileStorage.deleteProfileImage(cv.profileImageKey);
		const updated = await this.cvRepository.updateByUserId(userId, {
			profileImageKey: null,
			profileImageMime: null,
			profileImageSize: null,
		});
		await this.recordAudit("UPDATE", userId, updated, {
			operation: "DELETE_PROFILE_IMAGE",
		});
		return updated;
	}

	async listAttachments(userId) {
		if (!this.cvAttachmentRepository) {
			return [];
		}
		return this.cvAttachmentRepository.findByUserId(userId);
	}

	async uploadAttachment(userId, file, payload = {}) {
		if (!this.cvAttachmentRepository) {
			return null;
		}
		const existing = await this.cvRepository.findByUserIdIncludingDeleted(userId);
		let cv;
		if (!existing) {
			cv = await this.cvRepository.create({
				usuarioId: userId,
				estado: "BORRADOR",
				visibleEmpresas: false,
				activa: true,
			});
		} else if (existing.eliminadoEn) {
			cv = await this.cvRepository.restoreByUserId(userId, {});
		} else {
			cv = existing;
		}

		const attachmentId = randomUUID();
		let stored = null;
		try {
			stored = await this.fileStorage.uploadAttachment(
				userId,
				attachmentId,
				file,
			);
			const created = await this.cvAttachmentRepository.create({
				id: attachmentId,
				hojaDeVidaId: cv.id,
				tipo: payload.tipo,
				estado: "SUBIDO",
				archivoNombre: stored.originalName,
				mime: stored.mime,
				sizeBytes: stored.size,
				storageKey: stored.key,
				storageBucket: null,
			});
			await this.recordAudit("UPDATE", userId, cv, {
				operation: "ATTACHMENT_UPLOAD",
				attachmentId,
				tipo: payload.tipo,
			});
			return created;
		} catch (error) {
			if (stored?.key) {
				try {
					await this.fileStorage.deleteAttachment(stored.key);
				} catch (_err) {}
			}
			throw error;
		}
	}

	async getAttachmentUrl(userId, attachmentId) {
		if (!this.cvAttachmentRepository) {
			return null;
		}
		const attachment = await this.cvAttachmentRepository.findByIdForUser(
			userId,
			attachmentId,
		);
		if (!attachment) {
			return null;
		}
		const url = await this.fileStorage.getAttachmentUrl(attachment.storageKey);
		return { url, attachment };
	}

	async getAttachmentContent(userId, attachmentId) {
		if (!this.cvAttachmentRepository) {
			return null;
		}
		const attachment = await this.cvAttachmentRepository.findByIdForUser(
			userId,
			attachmentId,
		);
		if (!attachment) {
			return null;
		}
		const content = await this.fileStorage.getAttachmentContent(
			attachment.storageKey,
		);
		return { ...content, attachment };
	}

	async deleteAttachment(userId, attachmentId) {
		if (!this.cvAttachmentRepository) {
			return null;
		}
		const attachment = await this.cvAttachmentRepository.findByIdForUser(
			userId,
			attachmentId,
		);
		if (!attachment) {
			return null;
		}
		await this.fileStorage.deleteAttachment(attachment.storageKey);
		const updated = await this.cvAttachmentRepository.markDeleted(attachmentId);
		await this.recordAudit("UPDATE", userId, { id: attachment.hojaDeVidaId }, {
			operation: "ATTACHMENT_DELETE",
			attachmentId,
		});
		return updated;
	}

	async createAnalysis(userId, payload = {}) {
		if (!this.cvAnalysisRepository) {
			return { error: "CV_ANALYSIS_FAILED" };
		}
		const source = normalizeAnalysisSource(payload.source);
		const dailyLimit = resolveDailyLimit();
		const limits = await this.getAnalysisLimits(userId, dailyLimit);
		if (limits.remaining <= 0) {
			return { error: "CV_ANALYSIS_LIMIT_EXCEEDED" };
		}

		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv) {
			return { error: "CV_NOT_FOUND" };
		}
		if (source === "pdf" && !cv.cvPdfKey) {
			return { error: "CV_PDF_NOT_FOUND" };
		}

		const latest = await this.cvAnalysisRepository.findLatestByUserAndSource(
			userId,
			toAnalysisSourceEnum(source),
		);
		if (!payload.forceReanalyze && latest?.estado === "PROCESANDO") {
			return { error: "CV_ANALYSIS_IN_PROGRESS" };
		}

		const analysis = await this.cvAnalysisRepository.createPending({
			usuarioId: userId,
			hojaDeVidaId: cv.id,
			fuente: toAnalysisSourceEnum(source),
		});

		this.executeAnalysis(analysis.id, cv);

		await this.recordAudit("UPDATE", userId, cv, {
			operation: "CV_ANALYSIS_REQUESTED",
			analysisId: analysis.id,
			source,
		});

		return { analysis };
	}

	async executeAnalysis(analysisId, cv) {
		if (!this.cvAnalysisRepository) {
			return;
		}
		setImmediate(async () => {
			try {
				const result = analyzeCvRuleBased(cv);
				await this.cvAnalysisRepository.markCompleted(analysisId, {
					puntajeCompletitud: result.summary.completenessScore,
					puntajeCalidad: result.summary.qualityScore,
					resumen: result.summary,
					extraccion: result.extraction,
					secciones: result.sections,
					ats: result.ats,
				});
				await this.recordAudit("UPDATE", cv.usuarioId, cv, {
					operation: "CV_ANALYSIS_COMPLETED",
					analysisId,
				});
			} catch (error) {
				await this.cvAnalysisRepository.markFailed(analysisId, {
					errorCode: "CV_ANALYSIS_FAILED",
					errorDetalle: {
						message: "Fallo interno en analisis rule-based",
					},
				});
				await this.recordAudit("UPDATE", cv.usuarioId, cv, {
					operation: "CV_ANALYSIS_FAILED",
					analysisId,
				});
			}
		});
	}

	async getAnalysisById(userId, analysisId) {
		if (!this.cvAnalysisRepository) {
			return null;
		}
		return this.cvAnalysisRepository.findByIdForUser(userId, analysisId);
	}

	async getLatestAnalysis(userId, source) {
		if (!this.cvAnalysisRepository) {
			return null;
		}
		return this.cvAnalysisRepository.findLatestByUserAndSource(
			userId,
			toAnalysisSourceEnum(source),
		);
	}

	async rerunAnalysis(userId, analysisId) {
		if (!this.cvAnalysisRepository) {
			return { error: "CV_ANALYSIS_FAILED" };
		}
		const existing = await this.cvAnalysisRepository.findByIdForUser(
			userId,
			analysisId,
		);
		if (!existing) {
			return { error: "CV_ANALYSIS_NOT_FOUND" };
		}
		return this.createAnalysis(userId, {
			source: normalizeAnalysisSource(existing.fuente),
			forceReanalyze: true,
		});
	}

	async getAnalysisHistory(userId, options = {}) {
		if (!this.cvAnalysisRepository) {
			return {
				items: [],
				total: 0,
				page: 1,
				limit: 10,
			};
		}
		const normalizedSource = options.source
			? toAnalysisSourceEnum(options.source)
			: null;
		return this.cvAnalysisRepository.listByUser(userId, {
			source: normalizedSource,
			page: options.page,
			limit: options.limit,
		});
	}

	async getAnalysisLimits(userId, limitOverride = null) {
		if (!this.cvAnalysisRepository) {
			return null;
		}
		const dailyLimit =
			typeof limitOverride === "number" ? limitOverride : resolveDailyLimit();
		const now = new Date();
		const startAt = new Date(now);
		startAt.setHours(0, 0, 0, 0);
		const endAt = new Date(startAt);
		endAt.setDate(endAt.getDate() + 1);
		const used = await this.cvAnalysisRepository.countByUserIdBetween(
			userId,
			startAt,
			endAt,
		);
		const remaining = Math.max(dailyLimit - used, 0);
		return {
			dailyLimit,
			used,
			remaining,
			resetAt: endAt,
		};
	}

	async recordAudit(action, userId, cv, details = null) {
		if (!this.cvAuditRepository?.createEvent || !cv?.id) {
			return;
		}
		try {
			await this.cvAuditRepository.createEvent({
				usuarioId: userId,
				hojaDeVidaId: cv.id,
				accion: action,
				detalle: details,
			});
		} catch (error) {
			console.error("CV AUDIT ERROR:", error);
		}
	}
}

const buildPdfSnapshot = (cv, includeSensitive) => {
	const datosSensibles = includeSensitive
		? {
			tipoDocumento: cv?.datosSensibles?.tipoDocumento ?? null,
			numeroDocumento: cv?.datosSensibles?.numeroDocumento ?? null,
		}
		: null;
	return {
		templateVersion: PDF_TEMPLATE_VERSION,
		fullName: buildFullName(cv),
		tituloProfesional: cv?.tituloProfesional ?? null,
		resumenProfesional: cv?.resumenProfesional ?? null,
		telefono: cv?.telefono ?? null,
		emailContacto: cv?.emailContacto ?? null,
		pais: cv?.pais ?? null,
		ciudad: cv?.ciudad ?? null,
		portafolio: cv?.portafolio ?? null,
		profileImageKey: cv?.profileImageKey ?? null,
		profileImageMime: cv?.profileImageMime ?? null,
		profileImageSize: cv?.profileImageSize ?? null,
		habilidades: cv?.habilidades ?? null,
		habilidadesBlandas: cv?.habilidadesBlandas ?? null,
		experiencia: cv?.experiencia ?? null,
		educacion: cv?.educacion ?? null,
		certificaciones: cv?.certificaciones ?? null,
		proyectos: cv?.proyectos ?? null,
		referenciasLaborales: cv?.referenciasLaborales ?? null,
		datosSensibles,
	};
};

const hashSnapshot = (snapshot) =>
	createHash("sha256").update(JSON.stringify(snapshot)).digest("hex");

const buildFullName = (cv) =>
	[cv?.primerNombre, cv?.segundoNombre, cv?.primerApellido, cv?.segundoApellido]
		.filter((value) => value && String(value).trim())
		.join(" ")
		.trim();

const mergeExtracted = (existing, extracted) => {
	if (!extracted) {
		return {};
	}
	const base = existing || {};
	const data = {};
	const assignIfEmpty = (key) => {
		if (extracted[key] && !base[key]) {
			data[key] = extracted[key];
		}
	};
	assignIfEmpty("primerNombre");
	assignIfEmpty("segundoNombre");
	assignIfEmpty("primerApellido");
	assignIfEmpty("segundoApellido");
	assignIfEmpty("emailContacto");
	assignIfEmpty("telefono");
	return data;
};

const mergeDatosSensibles = (existing, payload) => {
	if (!Object.prototype.hasOwnProperty.call(payload, "datosSensibles")) {
		return payload;
	}
	const current = existing?.datosSensibles || {};
	const incoming = payload.datosSensibles || {};
	return {
		...payload,
		datosSensibles: { ...current, ...incoming },
	};
};

const normalizeAnalysisSource = (source) =>
	String(source || "internal").trim().toLowerCase();

const toAnalysisSourceEnum = (source) =>
	normalizeAnalysisSource(source) === "pdf" ? "PDF" : "INTERNAL";

const resolveDailyLimit = () => {
	const parsed = Number(process.env.CV_ANALYSIS_DAILY_LIMIT || 5);
	if (!Number.isFinite(parsed) || parsed <= 0) {
		return 5;
	}
	return Math.floor(parsed);
};
