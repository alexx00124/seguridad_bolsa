import apiClient from "../../../../services/utils/apiClient";

class JobsAPI {
	// Obtener lista de profesiones
	async getProfessions() {
		const response = await apiClient.get("/jobs/professions");
		return response.data;
	}

	// Búsqueda simple de profesiones para autocompletado
	async searchProfessions(query, limit = 8) {
		try {
			const response = await apiClient.post("/jobs/professions/search", {
				search: query,
			});

			if (
				response.data.success &&
				response.data.data &&
				response.data.data.professions
			) {
				// Convertir el array de strings a objetos con la estructura esperada
				const professions = response.data.data.professions
					.slice(0, limit)
					.map((profession) => ({
						text: profession.replace(/_/g, " "), // Convertir guiones bajos a espacios
						type: "profession",
						id: profession,
						name: profession.replace(/_/g, " "), // Agregar campo name para compatibilidad
					}));

				return {
					success: true,
					data: professions,
				};
			}

			return {
				success: false,
				data: [],
			};
		} catch (error) {
			console.error("Error searching professions:", error);
			return {
				success: false,
				data: [],
				error: error.message,
			};
		}
	}

	// Filtrado de profesiones con estadísticas
	async filterProfessions(filters = {}) {
		try {
			const params = new URLSearchParams();

			if (filters.search) params.append("search", filters.search);
			if (filters.location) params.append("location", filters.location);
			if (filters.company) params.append("company", filters.company);
			if (filters.salary) params.append("salary", filters.salary);
			if (filters.experience) params.append("experience", filters.experience);
			if (filters.contractType)
				params.append("contractType", filters.contractType);
			if (filters.remote) params.append("remote", filters.remote);
			if (filters.page) params.append("page", filters.page);
			if (filters.limit) params.append("limit", filters.limit);

			const queryString = params.toString();
			const url = `/jobs/professions/filter${queryString ? `?${queryString}` : ""}`;

			const response = await apiClient.get(url);
			return response.data;
		} catch (error) {
			console.error("Error filtering professions:", error);
			throw error;
		}
	}

	// Búsqueda de trabajos con sugerencias
	async searchJobs(query, limit = 5) {
		const params = new URLSearchParams();
		params.append("search", query);
		params.append("limit", limit);

		const response = await apiClient.get(`/jobs?${params.toString()}`);
		return response.data;
	}

	// Iniciar proceso de scraping
	async startScraping(profession, location, maxResults = 50) {
		const response = await apiClient.post("/jobs/scraping/start", {
			profession,
			location,
			maxResults,
		});
		return response.data;
	}

	// Obtener lista de trabajos con filtros completos
	async getJobs(filters = {}, options = {}) {
		const params = new URLSearchParams();

		if (filters.search) params.append("search", filters.search);
		if (filters.profession) params.append("profession", filters.profession);
		if (filters.location) params.append("location", filters.location);
		if (filters.company) params.append("company", filters.company);
		if (filters.source) params.append("source", filters.source);

		// ✅ Filtros por términos según backend
		if (filters.salary) params.append("salary", filters.salary);
		if (filters.experience) params.append("experience", filters.experience);
		if (filters.contractType)
			params.append("contractType", filters.contractType);

		// Modalidad: buscar en el título de la oferta
		if (filters.modalidad) {
			const modalidadTerms = {
				remoto: "remoto",
				presencial: "presencial",
			};
			const searchTerm = modalidadTerms[filters.modalidad.toLowerCase()];
			if (searchTerm) {
				// Agregar el término de modalidad a la búsqueda general
				const currentSearch = filters.search || "";
				const modalidadSearch = currentSearch
					? `${currentSearch} ${searchTerm}`
					: searchTerm;
				params.set("search", modalidadSearch);
			}
		}

		// Paginación
		if (filters.page) params.append("page", filters.page);
		if (filters.limit) params.append("limit", filters.limit);

		const queryString = params.toString();
		const url = queryString ? `/jobs?${queryString}` : "/jobs";

		const response = await apiClient.get(url, {
			signal: options.signal, // ✅ soporta AbortController
			timeout: 15000, // ✅ evita colgarse
		});
		return response.data;
	}

	// Obtener estadísticas de trabajos
	async getJobStats() {
		const response = await apiClient.get("/jobs/stats");
		return response.data;
	}

	// Obtener estado de conexión
	async getConnectionStatus() {
		const response = await apiClient.get("/jobs/connection-status");
		return response.data;
	}
}

export const jobsAPI = new JobsAPI();
