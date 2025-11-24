import { useState, useEffect, useCallback } from "react";
import { jobsAPI } from "../api/jobs.api";

export const useJobDetails = (job) => {
	const [jobDetails, setJobDetails] = useState(job);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	// Obtener detalles completos del trabajo
	const fetchJobDetails = useCallback(async () => {
		if (!job.id || job.fullDescription) return;

		setLoading(true);
		setError(null);
		try {
			const response = await jobsAPI.getJobDetails(job.id);
			if (response.success) {
				setJobDetails(response.data);
			}
		} catch (err) {
			console.error("Error al obtener detalles:", err);
			setError("Error al cargar los detalles del trabajo");
		} finally {
			setLoading(false);
		}
	}, [job.id, job.fullDescription]);

	// Obtener icono según la fuente
	const getSourceIcon = useCallback((source) => {
		switch (source?.toLowerCase()) {
			case "computrabajo":
				return "💻";
			case "elempleo":
				return "🏢";
			case "colombiatrabajos":
				return "🇨🇴";
			default:
				return "💼";
		}
	}, []);

	// Obtener color según la fuente
	const getSourceColor = useCallback((source) => {
		switch (source?.toLowerCase()) {
			case "computrabajo":
				return "bg-blue-100 text-blue-800 border-blue-200";
			case "elempleo":
				return "bg-green-100 text-green-800 border-green-200";
			case "colombiatrabajos":
				return "bg-yellow-100 text-yellow-800 border-yellow-200";
			default:
				return "bg-gray-100 text-gray-800 border-gray-200";
		}
	}, []);

	// Formatear salario
	const formatSalary = useCallback((salary) => {
		if (!salary) return "No especificado";
		return new Intl.NumberFormat("es-CO", {
			style: "currency",
			currency: "COP",
			minimumFractionDigits: 0,
		}).format(salary);
	}, []);

	// Formatear fecha
	const formatDate = useCallback((date) => {
		if (!date) return "";
		return new Date(date).toLocaleDateString("es-CO", {
			weekday: "long",
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	}, []);

	// Manejar aplicación al trabajo
	const handleApply = useCallback(() => {
		if (jobDetails.applyUrl) {
			window.open(jobDetails.applyUrl, "_blank");
		} else if (jobDetails.originalUrl) {
			window.open(jobDetails.originalUrl, "_blank");
		}
	}, [jobDetails.applyUrl, jobDetails.originalUrl]);

	// Manejar compartir trabajo
	const handleShare = useCallback(async () => {
		if (navigator.share) {
			try {
				await navigator.share({
					title: jobDetails.title,
					text: `${jobDetails.title} en ${jobDetails.company}`,
					url: jobDetails.originalUrl || window.location.href,
				});
			} catch (err) {
				console.log("Error al compartir:", err);
			}
		} else {
			// Fallback: copiar al portapapeles
			navigator.clipboard.writeText(
				jobDetails.originalUrl || window.location.href,
			);
			alert("Enlace copiado al portapapeles");
		}
	}, [jobDetails.title, jobDetails.company, jobDetails.originalUrl]);

	// Efecto para cargar detalles cuando cambia el trabajo
	useEffect(() => {
		fetchJobDetails();
	}, [fetchJobDetails]);

	return {
		jobDetails,
		loading,
		error,
		getSourceIcon,
		getSourceColor,
		formatSalary,
		formatDate,
		handleApply,
		handleShare,
		refetch: fetchJobDetails,
	};
};
