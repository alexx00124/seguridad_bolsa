export class CvRepository {
	async findByUserId(_userId) {
		throw new Error("Not implemented");
	}

	async findByUserIdIncludingDeleted(_userId) {
		throw new Error("Not implemented");
	}

	async create(_data) {
		throw new Error("Not implemented");
	}

	async updateByUserId(_userId, _data) {
		throw new Error("Not implemented");
	}

	async updateEstadoByUserId(_userId, _estado) {
		throw new Error("Not implemented");
	}

	async updateVisibilidadByUserId(_userId, _visibleEmpresas) {
		throw new Error("Not implemented");
	}

	async softDeleteByUserId(_userId) {
		throw new Error("Not implemented");
	}

	async restoreByUserId(_userId, _data) {
		throw new Error("Not implemented");
	}
}
