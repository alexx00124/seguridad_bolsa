import apiClient from "../utils/apiClient";

/**
 * Servicio para interactuar con la API de IA para procesamiento de currículum
 */
export const aiService = {
	/**
	 * Procesa el PDF del currículum usando IA para extraer información
	 * @returns {Promise<Object>} Respuesta con los datos extraídos del currículum
	 */
	async processCurriculumPDF() {
		try {
			const response = await apiClient.post(
				"/ia/curriculum-processor/process",
				{},
			);

			// Si el status es 200, consideramos la respuesta como exitosa
			// independientemente del campo success en la respuesta
			if (response.status === 200) {
				// Si tiene data directamente o dentro de response.data
				const data = response.data.data || response.data;

				return {
					success: true,
					data: data,
					metadata: response.data.metadata,
				};
			} else if (response.data.success) {
				return {
					success: true,
					data: response.data.data,
					metadata: response.data.metadata,
				};
			} else {
				return {
					success: false,
					error: response.data.message || "Error al procesar el currículum",
				};
			}
		} catch (error) {
			console.error("Error en aiService.processCurriculumPDF:", error);

			// Manejo específico de errores según el código de estado
			if (error.response) {
				const { status, data } = error.response;

				switch (status) {
					case 400:
						return {
							success: false,
							error:
								data.error ||
								"Solicitud inválida. Verifica que tengas un PDF subido.",
						};
					case 403:
						return {
							success: false,
							error: "No tienes permisos para acceder a este archivo.",
						};
					case 404:
						return {
							success: false,
							error: "El archivo PDF no fue encontrado.",
						};
					case 429:
						return {
							success: false,
							error: "Demasiadas peticiones. Intenta de nuevo en 15 minutos.",
							rateLimited: true,
						};
					case 500:
						return {
							success: false,
							error: "Error interno del servidor. Intenta de nuevo más tarde.",
						};
					default:
						return {
							success: false,
							error:
								data.error || "Error desconocido al procesar el currículum",
						};
				}
			} else if (error.request) {
				return {
					success: false,
					error:
						"No se pudo conectar con el servidor. Verifica tu conexión a internet.",
				};
			} else {
				return {
					success: false,
					error: "Error inesperado al procesar la solicitud.",
				};
			}
		}
	},
};
