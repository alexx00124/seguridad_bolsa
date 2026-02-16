export class MatchingService {
	constructor(matchingRepository) {
		this.matchingRepository = matchingRepository;
	}

	async create(payload) {
		return this.matchingRepository.create(payload);
	}

	async getById(id) {
		return this.matchingRepository.findById(id);
	}

	async listByUserId(userId) {
		return this.matchingRepository.listByUserId(userId);
	}

	async deleteById(id) {
		return this.matchingRepository.deleteById(id);
	}
}
