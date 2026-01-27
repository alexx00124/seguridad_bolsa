import apiClient from "../utils/apiClient";

class AuthAPI {
	async loginWithGoogle(googleToken) {
		// Código original para producción
		const response = await apiClient.post("/auth/google", {
			token: googleToken,
		});
		return response.data;
	}

	// Nueva función para login tradicional
	async loginWithEmail(payload) {
	  const response = await apiClient.post("/auth/login", payload);
	  return response.data;
	}


	async register(data) {
	  // data incluye TODO + recaptchaToken
	  const response = await apiClient.post("/auth/register", data);
	  return response.data;
	}

	// Función obsoleta - mantenida para compatibilidad
	async refreshToken(refreshToken) {
		throw new Error(
			"Refresh token functionality has been removed. Please login again.",
		);
	}

	async getMe() {
		const response = await apiClient.get("/auth/me");
		return response.data;
	}

	async logout() {
		const response = await apiClient.post("/auth/logout");
		return response.data;
	}

	// Nuevas funciones para gestión de contraseñas
	async setupPassword(password, confirmPassword) {
		const response = await apiClient.post("/auth/setup-password", {
			password,
			confirmPassword,
		});
		return response.data;
	}

	async forgotPassword({ email, recaptchaToken }) {
	  const payload = {
	    email: email.trim(),
	    recaptchaToken,
	  };
  
	  const response = await apiClient.post("/auth/forgot-password", payload);
	  return response.data;
	}



	async resetPassword(token, password, confirmPassword) {
		const response = await apiClient.post("/auth/reset-password", {
			token,
			password,
			confirmPassword,
		});
		return response.data;
	}

	async registerWithEmail(formData) {
		const response = await apiClient.post("/auth/register", formData);
		return response.data;
	}

	// Nuevas funciones para onboarding
	// Eliminar estas funciones:
	// - updateOnboardingStep
	// - completeOnboarding
	// Y cualquier otra función relacionada con onboarding
	async updateOnboardingStep(step) {
		const response = await apiClient.put("/auth/onboarding/step", {
			step,
		});
		return response.data;
	}

	async completeOnboarding() {
		const response = await apiClient.post("/auth/onboarding/complete", {});
		return response.data;
	}

	// Funciones para actualizar perfil durante onboarding
	async updateProfile(profileData) {
		const response = await apiClient.put("/perfil", profileData);
		return response.data;
	}

	async uploadProfilePicture(file) {
		const formData = new FormData();
		formData.append("profilePicture", file);

		const response = await apiClient.post("/auth/profile/picture", formData, {
			headers: {
				"Content-Type": "multipart/form-data",
			},
		});
		return response.data;
	}

	async uploadResume(file) {
		const formData = new FormData();
		formData.append("resume", file);

		const response = await apiClient.post("/auth/profile/resume", formData, {
			headers: {
				"Content-Type": "multipart/form-data",
			},
		});
		return response.data;
	}
}

export const authAPI = new AuthAPI();
