import apiClient from "../../../../services/utils/apiClient";

class CurriculumTextAPI {
	async getCurriculum() {
		const response = await apiClient.get("/cv/me");
		return response.data;
	}

	async createOrUpdateCurriculum(curriculumData) {
		const response = await apiClient.put("/cv", curriculumData);
		return response.data;
	}

	async deleteCurriculum() {
		const response = await apiClient.delete("/cv");
		return response.data;
	}
}

export const curriculumTextAPI = new CurriculumTextAPI();
