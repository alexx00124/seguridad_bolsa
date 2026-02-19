import axios from "axios";
import { BASE_URL } from "../../../config/axiosSetup";
import { sessionStorageService } from "./sessionStorageService";

const apiClient = axios.create({
	baseURL: BASE_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

// Interceptor para agregar token automáticamente
apiClient.interceptors.request.use(
	(config) => {
		const sessionId = sessionStorageService.getSessionId();
		if (sessionId) {
			config.headers.Authorization = `Session ${sessionId}`;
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
		if (error.response?.status === 401) {
			sessionStorageService.clearAll();

			// No redirigir si estamos en páginas públicas
			const publicPaths = ["/auth", "/reset-password", "/forgot-password"];
			const isPublicPath = publicPaths.some((path) =>
				window.location.pathname.startsWith(path),
			);
			if (!isPublicPath) {
				window.location.href = "/auth";
			}
		}

		return Promise.reject(error);
	},
);

export default apiClient;
