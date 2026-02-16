import apiClient from "../../../../services/utils/apiClient";

class JobsAPI {
	// Obtener lista de profesiones
	async getProfessions() {
		return { success: true, data: [] };
	}

	// Búsqueda simple de profesiones para autocompletado
	async searchProfessions(_query, _limit = 8) {
		return { success: true, data: [] };
	}

	// Filtrado de profesiones con estadísticas
	async filterProfessions(_filters = {}) {
		return { success: true, data: [], pagination: { total: 0 } };
	}

	// Búsqueda de trabajos con sugerencias
	async searchJobs(query, limit = 5) {
		const params = new URLSearchParams();
		params.append("search", query);
		params.append("limit", limit);

		const response = await apiClient.get(`/jobs?${params.toString()}`);
		return normalizeJobsResponse(response.data);
	}

	// Iniciar proceso de scraping
	async startScraping(_profession, _location, _maxResults = 50) {
		return {
			success: false,
			message: "Scraping no disponible en esta version.",
		};
	}

	// Obtener lista de trabajos con filtros completos
	async getJobs(filters = {}, options = {}) {
		const params = new URLSearchParams();

		if (filters.search) params.append("search", filters.search);
		if (filters.location) params.append("ubicacion", filters.location);
		if (filters.company) params.append("empresa", filters.company);
		if (filters.modalidad) params.append("modalidad", filters.modalidad);
		if (filters.source) params.append("fuente", filters.source);
		if (filters.salarioMin) params.append("salarioMin", filters.salarioMin);
		if (filters.salarioMax) params.append("salarioMax", filters.salarioMax);

		// Paginación
		if (filters.page) params.append("page", filters.page);
		if (filters.limit) params.append("limit", filters.limit);

		const queryString = params.toString();
		const url = queryString ? `/jobs?${queryString}` : "/jobs";

		const response = await apiClient.get(url, {
			signal: options.signal, // ✅ soporta AbortController
			timeout: 15000, // ✅ evita colgarse
		});
		return normalizeJobsResponse(response.data);
	}

	// Obtener estadísticas de trabajos
	async getJobStats() {
		return { success: false, data: null };
	}

	// Obtener estado de conexión
	async getConnectionStatus() {
		return { success: false, data: null };
	}
}

export const jobsAPI = new JobsAPI();

const normalizeJobsResponse = (data) => {
	const rawItems = data.items || data.data || [];
	const items = rawItems.map((job) => ({
		...job,
		title: job.title || job.titulo,
		description: job.description || job.descripcion,
		company: job.company || job.empresa,
		location: job.location || job.ubicacion,
		salaryMin: job.salaryMin || job.salarioMin,
		salaryMax: job.salaryMax || job.salarioMax,
	}));
	return {
		success: true,
		data: items,
		pagination: data.pagination || {
			total: data.pagination?.total ?? items.length,
			page: data.pagination?.page ?? 1,
			limit: data.pagination?.limit ?? items.length,
		},
	};
};
