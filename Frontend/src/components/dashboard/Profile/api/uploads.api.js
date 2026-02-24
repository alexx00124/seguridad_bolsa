import apiClient from "../../../../services/utils/apiClient";

class UploadsAPI {
	async uploadProfileImage(imageFile) {
		const formData = new FormData();
		formData.append("file", imageFile);
		const response = await apiClient.post("/cv/profile-image", formData);
		return response.data;
	}

	async getProfileImageUrl() {
		const response = await apiClient.get("/cv/profile-image");
		return response.data;
	}

	// Obtener imagen directamente (proxy, evita CORS de S3)
	async getProfileImageContent() {
		const response = await apiClient.get("/cv/profile-image/download", {
			params: { t: Date.now() },
			responseType: "blob",
		});
		return response.data;
	}

	async deleteProfileImage() {
		const response = await apiClient.delete("/cv/profile-image");
		return response.data;
	}

	async uploadCurriculumPDF(pdfFile) {
		const formData = new FormData();
		formData.append("file", pdfFile);
		const response = await apiClient.post("/cv/pdf", formData);
		return response.data;
	}

	async getCurriculumPDF() {
		const response = await apiClient.get("/cv/pdf");
		return response.data;
	}

	// Obtener PDF directamente (proxy, evita CORS de S3)
	async getCurriculumPDFContent() {
		const response = await apiClient.get("/cv/pdf/download", {
			responseType: "blob",
		});
		return response.data;
	}

	async generateCurriculumPdf() {
		const response = await apiClient.post("/cv/pdf/generated");
		return response.data;
	}

	async getGeneratedCurriculumPdf() {
		const response = await apiClient.get("/cv/pdf/generated");
		return response.data;
	}

	async getGeneratedCurriculumPdfContent() {
		const response = await apiClient.get("/cv/pdf/generated/download", {
			params: { t: Date.now() },
			responseType: "blob",
		});
		return response.data;
	}

	async deleteCurriculumPDF() {
		const response = await apiClient.delete("/cv/pdf");
		return response.data;
	}

	async listAttachments() {
		const response = await apiClient.get("/cv/attachments");
		return response.data;
	}

	async uploadAttachment(file, tipo) {
		const formData = new FormData();
		formData.append("file", file);
		formData.append("tipo", tipo);
		const response = await apiClient.post("/cv/attachments", formData);
		return response.data;
	}

	async getAttachmentContent(attachmentId) {
		const response = await apiClient.get(
			`/cv/attachments/${attachmentId}/download`,
			{
				params: { t: Date.now() },
				responseType: "blob",
			},
		);
		return response.data;
	}

	async deleteAttachment(attachmentId) {
		const response = await apiClient.delete(`/cv/attachments/${attachmentId}`);
		return response.data;
	}
}

export const uploadsAPI = new UploadsAPI();
