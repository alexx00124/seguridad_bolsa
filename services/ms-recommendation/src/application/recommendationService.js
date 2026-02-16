export class RecommendationService {
	constructor(recommendationRepository) {
		this.recommendationRepository = recommendationRepository;
	}

	async create(payload) {
		return this.recommendationRepository.create(payload);
	}

	async getById(id) {
		return this.recommendationRepository.findById(id);
	}

	async listByUserId(userId) {
		return this.recommendationRepository.listByUserId(userId);
	}

	async update(id, payload) {
		return this.recommendationRepository.updateById(id, payload);
	}

	async delete(id) {
		return this.recommendationRepository.deleteById(id);
	}
}
