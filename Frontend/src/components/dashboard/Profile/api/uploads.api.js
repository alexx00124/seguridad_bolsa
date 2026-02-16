class UploadsAPI {
	async uploadProfileImage(_imageFile) {
		throw new Error("Subida de imagen no disponible en esta versión.");
	}

	async deleteProfileImage() {
		throw new Error("Eliminación de imagen no disponible en esta versión.");
	}

	async uploadCurriculumPDF(_pdfFile) {
		throw new Error("Subida de PDF no disponible en esta versión.");
	}

	async getCurriculumPDF() {
		throw new Error("Descarga de PDF no disponible en esta versión.");
	}

	async deleteCurriculumPDF() {
		throw new Error("Eliminación de PDF no disponible en esta versión.");
	}
}

export const uploadsAPI = new UploadsAPI();
