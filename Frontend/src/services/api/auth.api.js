import apiClient from "../utils/apiClient";

class AuthAPI {
	// Nueva función para login tradicional
	async loginWithEmail(payload) {
		const response = await apiClient.post("/auth/login", payload);
		return response.data;
	}

	async register(data) {
		const response = await apiClient.post("/auth/register", data);
		return response.data;
	}

	async getMe() {
		const response = await apiClient.get("/auth/me");
		return response.data;
	}

	async logout() {
		const response = await apiClient.post("/auth/logout");
		return response.data;
	}

	async registerWithEmail(formData) {
		const response = await apiClient.post("/auth/register", formData);
		return response.data;
	}

	async forgotPassword(email) {
		const response = await apiClient.post("/auth/forgot-password", { email });
		return response.data;
	}

	async resetPassword({ token, password, confirmPassword }) {
		const response = await apiClient.post("/auth/reset-password", {
			token,
			password,
			confirmPassword,
		});
		return response.data;
	}

	async keepAlive() {
		const response = await apiClient.post("/auth/keep-alive");
		return response.data;
	}
}

export const authAPI = new AuthAPI();
