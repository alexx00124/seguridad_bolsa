import apiClient from "../../../../services/utils/apiClient";

class ProfileAPI {
	async getProfile() {
		const response = await apiClient.get("/auth/me");
		const user = response.data.user || response.data;

		return {
			perfil: {
				primerNombre: user.primerNombre || "",
				segundoNombre: user.segundoNombre || "",
				primerApellido: user.primerApellido || "",
				segundoApellido: user.segundoApellido || "",
				tipoDocumento: user.tipoDocumento || "CC",
				numeroDocumento: user.numeroDocumento || "",
			},
		};
	}

	async updateProfile(_profileData) {
		throw new Error("Actualización de perfil no disponible en esta versión.");
	}

	async deleteProfile() {
		throw new Error("Eliminación de perfil no disponible en esta versión.");
	}
}

export const profileAPI = new ProfileAPI();
