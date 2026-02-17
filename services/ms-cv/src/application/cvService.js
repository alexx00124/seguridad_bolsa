export class CvService {
	constructor(cvRepository) {
		this.cvRepository = cvRepository;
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
