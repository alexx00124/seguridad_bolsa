import { useState, useEffect, useCallback } from "react";
import { jobsAPI } from "../api/jobs.api";

export const useJobSearch = () => {
	const [suggestions, setSuggestions] = useState([]);
	const [searchLoading, setSearchLoading] = useState(false);
	const [searchError, setSearchError] = useState(null);
	const [validProfessions, setValidProfessions] = useState(new Set()); // Nuevo estado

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
			// Buscar en paralelo ofertas y profesiones
			const [jobsResponse, professionsResponse] = await Promise.all([
				jobsAPI.searchJobs(query, 3),
				jobsAPI.searchProfessions(query, 3),
			]);

			const combinedSuggestions = [];

			// Agregar profesiones (tienen prioridad para scraping)
			if (professionsResponse.success && professionsResponse.data) {
				professionsResponse.data.forEach((profession) => {
					if (
						profession.name &&
						profession.name.toLowerCase().includes(query.toLowerCase())
					) {
						combinedSuggestions.push({
							text: profession.name,
							type: "profession",
							id: profession.id,
						});
						// Guardar en el registro de profesiones válidas
						setValidProfessions(
							(prev) => new Set([...prev, profession.name.toLowerCase()]),
						);
					}
				});
			}

			// Agregar ofertas de trabajo (solo para búsqueda, no para scraping)
			if (jobsResponse.success && jobsResponse.data) {
				const uniqueJobTitles = [
					...new Set(jobsResponse.data.map((job) => job.title)),
				]
					.filter(
						(title) =>
							title && title.toLowerCase().includes(query.toLowerCase()),
					)
					.slice(0, 3);

				uniqueJobTitles.forEach((title) => {
					// Evitar duplicados con profesiones
					const isDuplicate = combinedSuggestions.some(
						(s) => s.text.toLowerCase() === title.toLowerCase(),
					);

					if (!isDuplicate) {
						combinedSuggestions.push({
							text: title,
							type: "job_offer",
							id: null,
						});
					}
				});
			}

			setSuggestions(combinedSuggestions.slice(0, 8)); // Máximo 8 sugerencias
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
