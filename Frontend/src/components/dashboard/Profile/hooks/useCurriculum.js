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

				const response = await uploadsAPI.getCurriculumPDF();

				// Verificar si la respuesta es válida
				if (response) {
					// Si es un objeto con URL
					if (
						typeof response === "object" &&
						(response.curriculumUrl || response.url)
					) {
						const url = response.curriculumUrl || response.url;
						// Validar que la URL sea válida antes de usarla
						try {
							new URL(url);
							setCurriculumUrl(url);
							// Intento heurístico de tipo por extensión
							try {
								const ext = new URL(url).pathname
									.split(".")
									.pop()
									?.toLowerCase();
								let computedMime = null;
								if (ext === "pdf") computedMime = "application/pdf";
								else if (ext === "doc") computedMime = "application/msword";
								else if (ext === "docx")
									computedMime =
										"application/vnd.openxmlformats-officedocument.wordprocessingml.document";
								setCurriculumMimeType(computedMime);
								// Guardar en caché de sesión
								if (cacheKey) {
									setSessionCache(cacheKey, {
										url,
										dataUrl: null,
										mimeType: computedMime,
										type: "redirect",
									});
								}
							} catch {}
						} catch (_urlError) {
							setCurriculumUrl(null);
							setCurriculumMimeType(null);
						}
					}
					// Si es un ArrayBuffer (PDF binario)
					else if (response instanceof ArrayBuffer) {
						try {
							const pdfBlob = new Blob([response], { type: "application/pdf" });
							const blobUrl = URL.createObjectURL(pdfBlob);
							setCurriculumUrl(blobUrl);
							setCurriculumMimeType("application/pdf");

							// Construir data URL en base64 para mayor compatibilidad
							try {
								const bytes = new Uint8Array(response);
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
						} catch (_arrayBufferError) {
							setCurriculumUrl(null);
							setCurriculumDataUrl(null);
							setCurriculumMimeType(null);
						}
					}
					// Si es un blob
					else if (response instanceof Blob && response.size > 0) {
						try {
							// Si el tipo no es PDF, forzamos application/pdf
							const blobToUse =
								response.type === "application/pdf"
									? response
									: new Blob([response], { type: "application/pdf" });

							const blobUrl = URL.createObjectURL(blobToUse);
							setCurriculumUrl(blobUrl);
							setCurriculumMimeType("application/pdf");

							// Intentar construir data URL también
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
					}
					// Si es una URL directa como string
					else if (typeof response === "string") {
						try {
							// Verificar si es una URL válida
							new URL(response);
							setCurriculumUrl(response);
							setCurriculumDataUrl(null);
							// Heurística por extensión
							try {
								const ext = new URL(response).pathname
									.split(".")
									.pop()
									?.toLowerCase();
								let computedMime = null;
								if (ext === "pdf") computedMime = "application/pdf";
								else if (ext === "doc") computedMime = "application/msword";
								else if (ext === "docx")
									computedMime =
										"application/vnd.openxmlformats-officedocument.wordprocessingml.document";
								setCurriculumMimeType(computedMime);
								// Guardar en caché de sesión
								if (cacheKey) {
									setSessionCache(cacheKey, {
										url: response,
										dataUrl: null,
										mimeType: computedMime,
										type: "redirect",
									});
								}
							} catch {}
						} catch (_urlError) {
							setCurriculumUrl(null);
							setCurriculumDataUrl(null);
							setCurriculumMimeType(null);
						}
					} else {
						setCurriculumUrl(null);
						setCurriculumDataUrl(null);
						setCurriculumMimeType(null);
						// Limpiar caché de sesión
						if (cacheKey) removeSessionCache(cacheKey);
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
				err.response?.data?.message || "Error al subir el currículum";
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
				err.response?.data?.message || "Error al eliminar el currículum";
			setError(errorMsg);
			return { success: false, error: errorMsg };
		}
	};

	// Cargar currículum al montar el componente
	useEffect(() => {
		fetchCurriculum();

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
	}, [cacheKey, curriculumUrl, fetchCurriculum]);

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
