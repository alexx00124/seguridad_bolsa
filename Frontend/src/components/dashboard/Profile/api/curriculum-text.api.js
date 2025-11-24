import apiClient from "../../../../services/utils/apiClient";

class CurriculumTextAPI {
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

	async getPublicCurricula(params = {}) {
		const queryParams = new URLSearchParams();

		if (params.page) queryParams.append("page", params.page);
		if (params.limit) queryParams.append("limit", params.limit);
		if (params.search) queryParams.append("search", params.search);
		if (params.skills) queryParams.append("skills", params.skills);

		const response = await apiClient.get(
			`/curriculum/public?${queryParams.toString()}`,
		);
		return response.data;
	}
}

export const curriculumTextAPI = new CurriculumTextAPI();
