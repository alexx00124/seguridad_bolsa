import apiClient from "../../../../services/utils/apiClient";

class CvAnalysisAPI {
	async createAnalysis(payload) {
		const response = await apiClient.post("/cv/analysis", payload);
		return response.data;
	}

	async getAnalysisById(analysisId) {
		const response = await apiClient.get(`/cv/analysis/${analysisId}`);
		return response.data;
	}

	async getLatestAnalysis(source = "internal") {
		const response = await apiClient.get("/cv/analysis/latest", {
			params: { source },
		});
		return response.data;
	}

	async rerunAnalysis(analysisId) {
		const response = await apiClient.post(`/cv/analysis/${analysisId}/rerun`);
		return response.data;
	}

	async getAnalysisHistory(params = {}) {
		const response = await apiClient.get("/cv/analysis/history", {
			params,
		});
		return response.data;
	}

	async getMyAnalysisLimits() {
		const response = await apiClient.get("/cv/analysis/limits/me");
		return response.data;
	}
}

export const cvAnalysisAPI = new CvAnalysisAPI();
