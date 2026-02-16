export class JobService {
	constructor(jobRepository) {
		this.jobRepository = jobRepository;
	}

	async list(filters, pagination) {
		return this.jobRepository.list(filters, pagination);
	}

	async getById(id) {
		return this.jobRepository.findById(id);
	}

	async create(payload) {
		return this.jobRepository.create(payload);
	}

	async update(id, payload) {
		return this.jobRepository.updateById(id, payload);
	}

	async delete(id) {
		return this.jobRepository.deleteById(id);
	}
}
