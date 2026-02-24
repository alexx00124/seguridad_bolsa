import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../../context/AuthContextt";
import { uploadsAPI } from "../api/uploads.api";

// Utils de caché por sesión
const getSessionCache = (key) => {
	try {
		const raw = sessionStorage.getItem(key);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
};
const setSessionCache = (key, value) => {
	try {
		sessionStorage.setItem(key, JSON.stringify(value));
	} catch {}
};
const removeSessionCache = (key) => {
	try {
		sessionStorage.removeItem(key);
	} catch {}
};

export const useCurriculum = () => {
	const [curriculumUrl, setCurriculumUrl] = useState(null);
	const [curriculumDataUrl, setCurriculumDataUrl] = useState(null);
	const [curriculumMimeType, setCurriculumMimeType] = useState(null);
	const [uploading, setUploading] = useState(false);
	const [error, setError] = useState(null);
	const { user } = useAuth();
	const userId = user?.data?.id || user?.id || null;
	const cacheKey = userId ? `bolsa_empleo_curriculum_${userId}` : null;

	// Obtener currículum
	const fetchCurriculum = useCallback(
		async (forceRefresh = false) => {
			try {
				// Usar caché por sesión si existe y no se fuerza el refresh
				if (cacheKey && !forceRefresh) {
					const cached = getSessionCache(cacheKey);
					if (cached?.url || cached?.dataUrl) {
						setCurriculumUrl(cached.url || null);
						setCurriculumDataUrl(cached.dataUrl || null);
						setCurriculumMimeType(cached.mimeType || null);
						return;
					}
				}

				// Usar endpoint de proxy para evitar problemas de CORS con S3
				const blob = await uploadsAPI.getCurriculumPDFContent();

				// Verificar si la respuesta es válida
				if (blob && blob.size > 0) {
					try {
						// Si el tipo no es PDF, forzamos application/pdf
						const blobToUse =
							blob.type === "application/pdf"
								? blob
								: new Blob([blob], { type: "application/pdf" });

						const blobUrl = URL.createObjectURL(blobToUse);
						setCurriculumUrl(blobUrl);
						setCurriculumMimeType("application/pdf");

						// Construir data URL en base64 para mayor compatibilidad
						try {
							const ab = await blobToUse.arrayBuffer();
							const bytes = new Uint8Array(ab);
							let binary = "";
							const chunkSize = 0x8000;
							for (let i = 0; i < bytes.length; i += chunkSize) {
								binary += String.fromCharCode.apply(
									null,
									bytes.subarray(i, i + chunkSize),
								);
							}
							const base64 = btoa(binary);
							setCurriculumDataUrl(`data:application/pdf;base64,${base64}`);
							// Guardar en caché de sesión
							if (cacheKey) {
								setSessionCache(cacheKey, {
									url: blobUrl,
									dataUrl: `data:application/pdf;base64,${base64}`,
									mimeType: "application/pdf",
									type: "blob",
								});
							}
						} catch {}
					} catch (_blobError) {
						setCurriculumUrl(null);
						setCurriculumDataUrl(null);
						setCurriculumMimeType(null);
					}
				} else {
					setCurriculumUrl(null);
					setCurriculumDataUrl(null);
					setCurriculumMimeType(null);
					if (cacheKey) removeSessionCache(cacheKey);
				}
			} catch (err) {
				// Si es error 404, no hay currículum - esto es normal
				if (err.response?.status === 404) {
					setCurriculumUrl(null);
					setCurriculumDataUrl(null);
					setCurriculumMimeType(null);
					setError(null); // No mostrar error para 404
					if (cacheKey) removeSessionCache(cacheKey);
				} else {
					setError("Error al cargar el currículum");
					setCurriculumUrl(null);
					setCurriculumDataUrl(null);
					setCurriculumMimeType(null);
				}
			}
		},
		[cacheKey],
	);

	// Subir currículum
	const uploadCurriculum = async (file) => {
		// Validaciones: solo PDF
		const allowedTypes = ["application/pdf"];

		if (!allowedTypes.includes(file.type)) {
			const errorMsg = "Solo se permite PDF. Selecciona un archivo PDF válido.";
			setError(errorMsg);
			return { success: false, error: errorMsg };
		}

		if (file.size > 10 * 1024 * 1024) {
			const errorMsg = "El archivo es demasiado grande. Máximo 10MB.";
			setError(errorMsg);
			return { success: false, error: errorMsg };
		}

		setUploading(true);
		setError(null);

		try {
			const response = await uploadsAPI.uploadCurriculumPDF(file);
			// Después de subir exitosamente, refrescar para obtener el currículum
			setTimeout(() => {
				fetchCurriculum();
			}, 500); // Pequeño delay para asegurar que el archivo esté disponible
			return { success: true, data: response };
		} catch (err) {
			const errorMsg =
				err.response?.data?.error?.details?.message ||
				err.response?.data?.error?.message ||
				err.response?.data?.message ||
				"Error al subir el currículum";
			setError(errorMsg);
			return { success: false, error: errorMsg };
		} finally {
			setUploading(false);
		}
	};

	// Eliminar currículum
	const deleteCurriculum = async () => {
		try {
			await uploadsAPI.deleteCurriculumPDF();
			// Limpiar la URL del blob si existe
			if (curriculumUrl?.startsWith("blob:")) {
				try {
					URL.revokeObjectURL(curriculumUrl);
				} catch (_revokeError) {
					// Error silenciado
				}
			}
			setCurriculumUrl(null);
			setCurriculumMimeType(null);
			// Invalidar/limpiar caché de sesión
			if (cacheKey) removeSessionCache(cacheKey);
			return { success: true };
		} catch (err) {
			const errorMsg =
				err.response?.data?.error?.details?.message ||
				err.response?.data?.error?.message ||
				err.response?.data?.message ||
				"Error al eliminar el currículum";
			setError(errorMsg);
			return { success: false, error: errorMsg };
		}
	};

	// Cargar currículum cuando cambia el userId (limpiar estado anterior primero)
	useEffect(() => {
		// Limpiar estado anterior cuando cambia el cacheKey (userId)
		setCurriculumUrl(null);
		setCurriculumDataUrl(null);
		setCurriculumMimeType(null);
		setError(null);

		if (cacheKey) {
			fetchCurriculum();
		}

		// Cleanup: revocar URLs de blob al desmontar
		return () => {
			if (curriculumUrl?.startsWith("blob:")) {
				const cached = cacheKey ? getSessionCache(cacheKey) : null;
				if (!cached || curriculumUrl !== cached.url) {
					try {
						URL.revokeObjectURL(curriculumUrl);
					} catch {}
				}
			}
		};
	}, [cacheKey, fetchCurriculum, curriculumUrl]);

	// Cleanup cuando cambia curriculumUrl
	useEffect(() => {
		return () => {
			if (curriculumUrl?.startsWith("blob:")) {
				const cached = cacheKey ? getSessionCache(cacheKey) : null;
				if (!cached || curriculumUrl !== cached.url) {
					try {
						URL.revokeObjectURL(curriculumUrl);
					} catch {}
				}
			}
		};
	}, [cacheKey, curriculumUrl]);

	// Función para refrescar forzando actualización desde servidor
	const refreshCurriculum = async () => {
		// Limpiar caché antes de hacer fetch para forzar actualización desde servidor
		if (cacheKey) {
			removeSessionCache(cacheKey);
		}
		await fetchCurriculum(true); // Forzar refresh
	};

	return {
		curriculumUrl,
		curriculumDataUrl,
		curriculumMimeType,
		uploading,
		error,
		uploadCurriculum,
		deleteCurriculum,
		refreshCurriculum,
		clearError: () => setError(null),
	};
};
