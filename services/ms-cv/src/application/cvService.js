export class CvService {
	constructor(cvRepository, fileStorage) {
		this.cvRepository = cvRepository;
		this.fileStorage = fileStorage;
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
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv) {
			return null;
		}
		const result = await this.fileStorage.uploadCvPdf(userId, file);
		return this.cvRepository.updateByUserId(userId, {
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

	async uploadProfileImage(userId, file) {
		const cv = await this.cvRepository.findByUserId(userId);
		if (!cv) {
			return null;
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
