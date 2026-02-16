import { useState, useCallback } from "react";
import { jobsAPI } from "../api/jobs.api";

export const useJobSearch = () => {
	const [suggestions, setSuggestions] = useState([]);
	const [searchLoading, setSearchLoading] = useState(false);
	const [searchError, setSearchError] = useState(null);
	const [validProfessions] = useState(new Set());

	// Función para buscar sugerencias (ofertas + profesiones)
	const searchSuggestions = useCallback(async (query) => {
		if (!query || query.length < 2) {
			// Cambiar a mínimo 2 caracteres
			setSuggestions([]);
			return;
		}

		setSearchLoading(true);
		setSearchError(null);

		try {
			const jobsResponse = await jobsAPI.searchJobs(query, 3);
			const combinedSuggestions = [];

			if (jobsResponse.success && jobsResponse.data) {
				const uniqueJobTitles = [
					...new Set(jobsResponse.data.map((job) => job.titulo || job.title)),
				]
					.filter((title) => title?.toLowerCase().includes(query.toLowerCase()))
					.slice(0, 8);

				uniqueJobTitles.forEach((title) => {
					combinedSuggestions.push({
						text: title,
						type: "job_offer",
						id: null,
					});
				});
			}

			setSuggestions(combinedSuggestions.slice(0, 8));
		} catch (error) {
			console.error("Error searching suggestions:", error);
			setSearchError("Error al buscar sugerencias");
			setSuggestions([]);
		} finally {
			setSearchLoading(false);
		}
	}, []);

	// Limpiar sugerencias
	const clearSuggestions = useCallback(() => {
		setSuggestions([]);
		setSearchError(null);
	}, []);

	// Verificar si una búsqueda es una profesión válida para scraping
	const isProfessionForScraping = useCallback(
		(searchTerm) => {
			if (!searchTerm) return false;

			// Verificar en sugerencias actuales
			const inCurrentSuggestions = suggestions.some(
				(suggestion) =>
					suggestion.text.toLowerCase() === searchTerm.toLowerCase() &&
					suggestion.type === "profession",
			);

			// Verificar en el registro de profesiones válidas
			const inValidProfessions = validProfessions.has(searchTerm.toLowerCase());

			return inCurrentSuggestions || inValidProfessions;
		},
		[suggestions, validProfessions],
	);

	return {
		suggestions,
		searchLoading,
		searchError,
		searchSuggestions,
		clearSuggestions,
		isProfessionForScraping,
	};
};
