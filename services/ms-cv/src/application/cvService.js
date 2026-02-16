export class CvService {
	constructor(cvRepository) {
		this.cvRepository = cvRepository;
	}

	async getByUserId(userId) {
		return this.cvRepository.findByUserId(userId);
	}

	async createOrUpdate(userId, payload) {
		const existing = await this.cvRepository.findByUserId(userId);
		if (existing) {
			return this.cvRepository.updateByUserId(userId, payload);
		}
		return this.cvRepository.create({ usuarioId: userId, ...payload });
	}

	async deleteByUserId(userId) {
		return this.cvRepository.deleteByUserId(userId);
	}
}
