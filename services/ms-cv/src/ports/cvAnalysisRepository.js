export class CvAnalysisRepository {
	async createPending(_data) {
		throw new Error("Not implemented");
	}

	async findByIdForUser(_userId, _analysisId) {
		throw new Error("Not implemented");
	}

	async findLatestByUserAndSource(_userId, _source) {
		throw new Error("Not implemented");
	}

	async countByUserIdBetween(_userId, _startAt, _endAt) {
		throw new Error("Not implemented");
	}

	async listByUser(_userId, _options) {
		throw new Error("Not implemented");
	}

	async markCompleted(_analysisId, _data) {
		throw new Error("Not implemented");
	}

	async markFailed(_analysisId, _data) {
		throw new Error("Not implemented");
	}
}
