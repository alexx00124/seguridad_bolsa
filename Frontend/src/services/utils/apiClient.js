import axios from "axios";
import { BASE_URL } from "../../../config/axiosSetup";
import { cookieService } from "../auth/cookieService";
import { sessionStorageService } from "./sessionStorageService";

const apiClient = axios.create({
	baseURL: BASE_URL,
	withCredentials: true,
	headers: {
		"Content-Type": "application/json",
	},
});

// Interceptor para agregar token automáticamente
apiClient.interceptors.request.use(
	(config) => {
		const token = cookieService.getPermanentToken();
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	},
);

// Interceptor para manejar respuestas - simplificado para tokens permanentes
apiClient.interceptors.response.use(
	(response) => response,
	async (error) => {
		// Si recibimos 401, significa que el token permanente es inválido
		// No intentamos renovarlo, simplemente limpiamos y redirigimos
		if (error.response?.status === 401) {
			cookieService.clearTokens();
			sessionStorageService.clearAll();

			// Solo redirigir si no estamos ya en la página de auth
			if (!window.location.pathname.includes("/auth")) {
				window.location.href = "/auth";
			}
		}

		return Promise.reject(error);
	},
);

export default apiClient;
