import apiClient from "../../../../services/utils/apiClient";

class ProfileAPI {
	async getProfile() {
		const response = await apiClient.get("/perfil");
		return response.data;
	}

	async updateProfile(profileData) {
		const response = await apiClient.put("/perfil", profileData);
		return response.data;
	}

	async deleteProfile() {
		const response = await apiClient.delete("/perfil");
		return response.data;
	}
}

export const profileAPI = new ProfileAPI();
