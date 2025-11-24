import apiClient from "../../../../services/utils/apiClient";

class CurriculumAPI {
	async getCurriculum() {
		const response = await apiClient.get("/curriculum");
		return response.data;
	}

	async createOrUpdateCurriculum(curriculumData) {
		const response = await apiClient.post("/curriculum", curriculumData);
		return response.data;
	}

	async deleteCurriculum() {
		const response = await apiClient.delete("/curriculum");
		return response.data;
	}
}

export const curriculumAPI = new CurriculumAPI();
