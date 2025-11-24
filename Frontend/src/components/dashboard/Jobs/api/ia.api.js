import apiClient from "../../../../services/utils/apiClient";

class IAAPI {
	// POST /api/ia/enhance-job-description
	async enhanceJobDescription(jobId) {
		const response = await apiClient.post("/ia/enhance-job-description", {
			jobId,
		});
		return response.data; // { success, data: { descripcionIA, procesadoIA, fechaProcesadoIA, ... } }
	}

	// GET /api/ia/job/:id
	async getJobAI(jobId) {
		const response = await apiClient.get(`/ia/job/${jobId}`);
		return response.data; // { success, data: { descripcionIA, procesadoIA, fechaProcesadoIA, ... } }
	}
}

export const iaAPI = new IAAPI();
