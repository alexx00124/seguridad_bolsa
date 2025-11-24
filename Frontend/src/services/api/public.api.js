// Este archivo completo se puede eliminar
import apiClient from "../utils/apiClient";

class PublicAPI {
	async getRoles() {
		const response = await apiClient.get("/roles");
		return response.data;
	}

	async healthCheck() {
		const response = await apiClient.get("/health");
		return response.data;
	}
}

export const publicAPI = new PublicAPI();
