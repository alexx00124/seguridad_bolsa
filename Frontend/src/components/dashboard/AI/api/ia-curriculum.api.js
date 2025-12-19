import apiClient from "../../../../services/utils/apiClient";

class IACurriculumAPI {
	// POST /ia/curriculum/recommend - Obtener recomendaciones para un campo específico
	async recommendField(fieldName, fieldValue = "", allFields = {}) {
		const response = await apiClient.post("/ia/curriculum/recommend", {
			fieldName,
			fieldValue,
			allFields,
		});
		return response.data;
	}

	// POST /ia/curriculum/generate-latex - Generar código LaTeX del CV
	async generateLatex(curriculumData = null, targetJob = "", keywords = []) {
		const response = await apiClient.post("/ia/curriculum/generate-latex", {
			curriculumData,
			targetJob,
			keywords,
		});
		return response.data;
	}

	// POST /ia/curriculum/generate-pdf - Generar PDF del CV
	async generatePDF(
		curriculumData = null,
		targetJob = "",
		keywords = [],
		latexCode = "",
	) {
		const response = await apiClient.post(
			"/ia/curriculum/generate-pdf",
			{
				curriculumData,
				targetJob,
				keywords,
				latexCode,
			},
			{
				responseType: "blob", // Para manejar PDF como blob
			},
		);
		return response.data;
	}

	// GET /ia/curriculum/download/:userId - Descargar PDF generado
	async downloadPDF(userId) {
		const response = await apiClient.get(`/ia/curriculum/download/${userId}`, {
			responseType: "blob",
		});
		return response.data;
	}

	// DELETE /ia/curriculum/delete - Eliminar CV generado por IA
	async deleteCurriculum() {
		const response = await apiClient.delete("/ia/curriculum/delete");
		return response.data;
	}

	// Función helper para manejar descarga de PDF
	async downloadPDFFile(userId, fileName = "curriculum-optimizado.pdf") {
		try {
			const blob = await this.downloadPDF(userId);

			// Crear URL del blob
			const url = window.URL.createObjectURL(blob);

			// Crear elemento de descarga
			const link = document.createElement("a");
			link.href = url;
			link.download = fileName;
			document.body.appendChild(link);
			link.click();

			// Limpiar
			document.body.removeChild(link);
			window.URL.revokeObjectURL(url);

			return { success: true };
		} catch (error) {
			console.log("Error in AICurriculumAPI-downloadPDFFile ", error);
		}
	}
}

export const iaCurriculumAPI = new IACurriculumAPI();
