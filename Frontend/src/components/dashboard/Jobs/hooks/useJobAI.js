import { useCallback, useState, useEffect } from "react";
import { iaAPI } from "../api/ia.api";

export const useJobAI = () => {
	const [aiLoading, setAiLoading] = useState(false);
	const [aiError, setAiError] = useState(null);
	const [aiData, setAiData] = useState(null);
	const [currentJobId, setCurrentJobId] = useState(null);

	// Verificar si la descripción IA es válida (no es el placeholder por defecto)
	const isValidAIDescription = (descripcionIA) => {
		return (
			descripcionIA &&
			descripcionIA !== "Campo por modificar por IA" &&
			descripcionIA.trim() !== ""
		);
	};

	// Limpiar datos cuando cambia el trabajo
	const initializeForJob = useCallback(
		(jobId) => {
			if (currentJobId !== jobId) {
				setCurrentJobId(jobId);
				setAiData(null);
				setAiError(null);
			}
		},
		[currentJobId],
	);

	// Función principal que maneja GET y POST automáticamente
	const enhanceJobDescription = useCallback(
		async (jobId, { force = false } = {}) => {
			if (!jobId) {
				setAiError("No se encontró el ID del trabajo");
				return null;
			}

			setAiLoading(true);
			setAiError(null);

			try {
				// Primero intentar GET para ver si ya tiene datos de IA válidos
				if (!force) {
					try {
						const getRes = await iaAPI.getJobAI(jobId);
						if (getRes?.success && getRes.data) {
							// Si procesadoIA es true Y tiene descripción válida, usar los datos existentes
							if (
								getRes.data.procesadoIA &&
								isValidAIDescription(getRes.data.descripcionIA)
							) {
								setAiData(getRes.data);
								setAiLoading(false);
								return getRes.data;
							}
							// Si procesadoIA es false o descripción no válida, necesita procesamiento
						}
					} catch (e) {
						console.log(
							"No se pudieron obtener datos existentes, procediendo con POST",
						);
					}
				}

				// Si no existe, procesadoIA es false, o descripción no válida, hacer POST para generar
				const postRes = await iaAPI.enhanceJobDescription(jobId);
				if (postRes?.success) {
					// Actualizar con los datos del POST response
					setAiData(postRes.data || null);
					return postRes.data;
				}

				setAiError("No se pudo generar la descripción con IA");
				return null;
			} catch (e) {
				const errorMessage =
					e?.response?.data?.error ||
					e?.response?.data?.message ||
					"Error al procesar la descripción con IA";
				setAiError(errorMessage);
				return null;
			} finally {
				setAiLoading(false);
			}
		},
		[],
	);

	// Función para obtener datos de IA existentes (sin generar)
	const fetchExistingAI = useCallback(async (jobId) => {
		if (!jobId) return null;

		try {
			const getRes = await iaAPI.getJobAI(jobId);
			if (
				getRes?.success &&
				getRes.data &&
				isValidAIDescription(getRes.data.descripcionIA)
			) {
				setAiData(getRes.data);
				return getRes.data;
			}
		} catch (e) {
			// No hacer nada si no se pueden obtener datos existentes
		}

		return null;
	}, []);

	// Resetear estado
	const resetAI = useCallback(() => {
		setAiData(null);
		setAiError(null);
		setAiLoading(false);
	}, []);

	return {
		aiLoading,
		aiError,
		aiData,
		currentJobId,
		enhanceJobDescription,
		fetchExistingAI,
		initializeForJob,
		resetAI,
	};
};
