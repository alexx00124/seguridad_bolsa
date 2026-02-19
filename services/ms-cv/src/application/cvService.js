import { createHash } from "node:crypto";

const PDF_TEMPLATE_VERSION = "v4";

export class CvService {
	constructor(cvRepository, fileStorage, cvExtractor, pdfRenderer) {
		this.cvRepository = cvRepository;
		this.fileStorage = fileStorage;
		this.cvExtractor = cvExtractor;
		this.pdfRenderer = pdfRenderer;
	}

	async getByUserId(userId) {
		return this.cvRepository.findByUserId(userId);
	}

	async createOrUpdate(userId, payload) {
		const existing = await this.cvRepository.findByUserIdIncludingDeleted(userId);
		if (existing) {
			const mergedPayload = mergeDatosSensibles(existing, payload);
			if (existing.eliminadoEn) {
				return this.cvRepository.restoreByUserId(userId, mergedPayload);
			}
			return this.cvRepository.updateByUserId(userId, mergedPayload);
		}
		return this.cvRepository.create({
			usuarioId: userId,
			estado: "BORRADOR",
			visibleEmpresas: false,
			activa: true,
			...payload,
		});
	}

	async updateEstado(userId, estado) {
		return this.cvRepository.updateEstadoByUserId(userId, estado);
	}

	async updateVisibilidad(userId, visibleEmpresas) {
		return this.cvRepository.updateVisibilidadByUserId(
			userId,
			visibleEmpresas,
		);
	}

	async deleteByUserId(userId) {
		return this.cvRepository.softDeleteByUserId(userId);
	}

	async uploadCvPdf(userId, file) {
		const existing = await this.cvRepository.findByUserId(userId);
		if (!existing) {
			await this.cvRepository.create({
				usuarioId: userId,
				estado: "BORRADOR",
				visibleEmpresas: false,
				activa: true,
			});
		}
		const result = await this.fileStorage.uploadCvPdf(userId, file);
		const extracted = await this.cvExtractor.extractFromPdf(file?.buffer);
		const merged = mergeExtracted(
			existing || (await this.cvRepository.findByUserId(userId)),
			extracted,
		);
		return this.cvRepository.updateByUserId(userId, {
			...merged,
			cvPdfKey: result.key,
			cvPdfMime: result.mime,
			cvPdfSize: result.size,
		});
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
		return this.cvRepository.updateByUserId(userId, {
			cvPdfKey: null,
			cvPdfMime: null,
			cvPdfSize: null,
		});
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
		const existing = await this.cvRepository.findByUserId(userId);
		if (!existing) {
			await this.cvRepository.create({
				usuarioId: userId,
				estado: "BORRADOR",
				visibleEmpresas: false,
				activa: true,
			});
		}
		const result = await this.fileStorage.uploadProfileImage(userId, file);
		return this.cvRepository.updateByUserId(userId, {
			profileImageKey: result.key,
			profileImageMime: result.mime,
			profileImageSize: result.size,
		});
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
		return this.cvRepository.updateByUserId(userId, {
			profileImageKey: null,
			profileImageMime: null,
			profileImageSize: null,
		});
	}
}

const buildPdfSnapshot = (cv, _includeSensitive) => {
	const datosSensibles = {
		tipoDocumento: cv?.datosSensibles?.tipoDocumento ?? null,
		numeroDocumento: cv?.datosSensibles?.numeroDocumento ?? null,
	};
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
