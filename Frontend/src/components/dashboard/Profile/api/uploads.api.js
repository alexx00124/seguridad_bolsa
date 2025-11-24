import apiClient from "../../../../services/utils/apiClient";

class UploadsAPI {
	async uploadProfileImage(imageFile) {
		const formData = new FormData();
		formData.append("profileImage", imageFile);

		const response = await apiClient.post("/uploads/profile-image", formData, {
			headers: {
				"Content-Type": "multipart/form-data",
			},
		});
		return response.data;
	}

	async deleteProfileImage() {
		const response = await apiClient.delete("/uploads/profile-image");
		return response.data;
	}

	async uploadCurriculumPDF(pdfFile) {
		const formData = new FormData();
		formData.append("file", pdfFile);

		const response = await apiClient.post("/uploads/curriculum", formData, {
			headers: {
				"Content-Type": "multipart/form-data",
			},
		});
		return response.data;
	}

	async getCurriculumPDF() {
		try {
			const response = await apiClient.get("/uploads/curriculum", {
				responseType: "arraybuffer",
				headers: { Accept: "application/pdf" },
				maxRedirects: 5,
				validateStatus: function (status) {
					return status >= 200 && status < 400;
				},
			});
			return response.data;
		} catch (err) {
			if (err.response?.status === 404) {
				throw err;
			}
			try {
				const jsonResponse = await apiClient.get("/uploads/curriculum", {
					headers: { Accept: "application/json" },
					maxRedirects: 5,
					validateStatus: function (status) {
						return status >= 200 && status < 400;
					},
				});
				return jsonResponse.data;
			} catch (jsonErr) {
				throw err;
			}
		}
	}

	async deleteCurriculumPDF() {
		const response = await apiClient.delete("/uploads/curriculum");
		return response.data;
	}
}

export const uploadsAPI = new UploadsAPI();
