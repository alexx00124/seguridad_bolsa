export class FileStorage {
	async uploadCvPdf(_userId, _file) {
		throw new Error("Not implemented");
	}

	async getCvPdfUrl(_key) {
		throw new Error("Not implemented");
	}

	async getCvPdfContent(_key) {
		throw new Error("Not implemented");
	}

	async deleteCvPdf(_key) {
		throw new Error("Not implemented");
	}

	async uploadGeneratedPdf(_userId, _hash, _buffer) {
		throw new Error("Not implemented");
	}

	async getGeneratedPdfUrl(_key) {
		throw new Error("Not implemented");
	}

	async getGeneratedPdfContent(_key) {
		throw new Error("Not implemented");
	}

	async deleteGeneratedPdf(_key) {
		throw new Error("Not implemented");
	}

	async uploadProfileImage(_userId, _file) {
		throw new Error("Not implemented");
	}

	async getProfileImageUrl(_key) {
		throw new Error("Not implemented");
	}

	async getProfileImageContent(_key) {
		throw new Error("Not implemented");
	}

	async deleteProfileImage(_key) {
		throw new Error("Not implemented");
	}
}
