import { useState, useEffect, useCallback, useRef } from "react";
import { curriculumTextAPI } from "../api/curriculum-text.api";
import { uploadsAPI } from "../api/uploads.api";
import { useAuth } from "../../../../hooks/useAuth";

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

export const useCurriculumText = () => {
	const [curriculum, setCurriculum] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [saving, setSaving] = useState(false);
	const { user } = useAuth();
	const initialized = useRef(false);
	const currentUserId = user?.data?.id || user?.id || null;
	const cacheKey = currentUserId
		? `bolsa_empleo_curriculum_${currentUserId}`
		: null;

	const fetchCurriculum = useCallback(
		async (forceRefresh = false) => {
			if (!user) {
				setLoading(false);
				return;
			}

			try {
				setLoading(true);
				setError(null);

				// Usar caché de sesión si existe y no se fuerza el refresh
				if (cacheKey && !forceRefresh) {
					const cached = getSessionCache(cacheKey);
					if (cached?.data) {
						setCurriculum(cached.data);
						setLoading(false);
						return;
					}
				}

				const response = await curriculumTextAPI.getCurriculum();

				// Extraer el curriculum de la respuesta si viene anidado
				const curriculumData = response.cv || response.curriculum || response;
				setCurriculum(curriculumData);

				// Guardar en caché de sesión
				if (cacheKey) {
					setSessionCache(cacheKey, { data: curriculumData });
				}
			} catch (err) {
				console.error("Error fetching curriculum:", err);
				// Si es error 404, significa que no tiene curriculum aún
				if (err.response?.status === 404) {
					setCurriculum(null);
					setError(null);
					// Limpiar caché si no hay curriculum
					if (cacheKey) {
						removeSessionCache(cacheKey);
					}
				} else {
					setError(
						err.response?.data?.message ||
							err.message ||
							"Error al cargar el curriculum",
					);
				}
			} finally {
				setLoading(false);
			}
		},
		[user, cacheKey],
	);

	const openPreviewWindow = useCallback(() => {
		if (typeof window === "undefined") {
			return null;
		}
		const previewWindow = window.open("about:blank", "_blank");
		if (previewWindow) {
			previewWindow.document.title = "Generando PDF";
			previewWindow.document.body.innerHTML =
				'<p style="font-family: Arial; padding: 16px;">Generando PDF...</p>';
		}
		return previewWindow;
	}, []);

	const openGeneratedPdf = useCallback(async (previewWindow) => {
		const blob = await uploadsAPI.getGeneratedCurriculumPdfContent();
		if (!blob || blob.size === 0) {
			throw new Error("No se pudo obtener el PDF generado.");
		}
		const pdfBlob =
			blob.type === "application/pdf"
				? blob
				: new Blob([blob], { type: "application/pdf" });
		const pdfUrl = URL.createObjectURL(pdfBlob);
		if (previewWindow) {
			previewWindow.location.href = pdfUrl;
		} else {
			window.open(pdfUrl, "_blank");
		}
		setTimeout(() => {
			URL.revokeObjectURL(pdfUrl);
		}, 60000);
	}, []);

	const saveOrUpdateCurriculum = useCallback(
		async (curriculumData) => {
			try {
				setSaving(true);
				setError(null);
				const previewWindow = openPreviewWindow();

				const response =
					await curriculumTextAPI.createOrUpdateCurriculum(curriculumData);
				const updatedCurriculum =
					response.cv || response.curriculum || response;
				setCurriculum(updatedCurriculum);

				// Actualizar caché de sesión inmediatamente después de guardar
				if (cacheKey) {
					setSessionCache(cacheKey, { data: updatedCurriculum });
				}

				try {
					await uploadsAPI.generateCurriculumPdf();
					await openGeneratedPdf(previewWindow);
				} catch (pdfError) {
					if (previewWindow) {
						previewWindow.document.body.innerHTML =
							'<p style="font-family: Arial; padding: 16px;">No se pudo generar el PDF.</p>';
					}
					console.error("Error generando PDF:", pdfError);
				}

				return { success: true, data: updatedCurriculum };
			} catch (err) {
				console.error("Error saving curriculum:", err);
				const errorMessage =
					err.response?.data?.message ||
					err.message ||
					"Error al guardar el curriculum";
				setError(errorMessage);
				return { success: false, error: errorMessage };
			} finally {
				setSaving(false);
			}
		},
		[cacheKey, openGeneratedPdf, openPreviewWindow],
	);

	const deleteCurriculum = useCallback(async () => {
		try {
			setSaving(true);
			setError(null);

			await curriculumTextAPI.deleteCurriculum();
			setCurriculum(null);

			// Limpiar caché de sesión
			if (cacheKey) {
				removeSessionCache(cacheKey);
			}

			return { success: true };
		} catch (err) {
			console.error("Error deleting curriculum:", err);
			const errorMessage =
				err.response?.data?.error?.message ||
				err.response?.data?.message ||
				err.message ||
				"Error al eliminar el curriculum";
			setError(errorMessage);
			return { success: false, error: errorMessage };
		} finally {
			setSaving(false);
		}
	}, [cacheKey]);

	const updateEstado = useCallback(
		async (estado) => {
			try {
				setSaving(true);
				setError(null);
				const response = await curriculumTextAPI.updateEstado(estado);
				const updatedCurriculum =
					response.cv || response.curriculum || response;
				setCurriculum(updatedCurriculum);
				if (cacheKey) {
					setSessionCache(cacheKey, { data: updatedCurriculum });
				}
				return { success: true, data: updatedCurriculum };
			} catch (err) {
				console.error("Error updating estado:", err);
				const errorMessage =
					err.response?.data?.error?.message ||
					err.message ||
					"Error al actualizar el estado";
				setError(errorMessage);
				return {
					success: false,
					error: errorMessage,
					details: err.response?.data?.error?.details,
				};
			} finally {
				setSaving(false);
			}
		},
		[cacheKey],
	);

	const updateVisibilidad = useCallback(
		async (visibleEmpresas) => {
			try {
				setSaving(true);
				setError(null);
				const response =
					await curriculumTextAPI.updateVisibilidad(visibleEmpresas);
				const updatedCurriculum =
					response.cv || response.curriculum || response;
				setCurriculum(updatedCurriculum);
				if (cacheKey) {
					setSessionCache(cacheKey, { data: updatedCurriculum });
				}
				return { success: true, data: updatedCurriculum };
			} catch (err) {
				console.error("Error updating visibilidad:", err);
				const errorMessage =
					err.response?.data?.error?.message ||
					err.message ||
					"Error al actualizar la visibilidad";
				setError(errorMessage);
				return { success: false, error: errorMessage };
			} finally {
				setSaving(false);
			}
		},
		[cacheKey],
	);

	const refreshCurriculum = useCallback(async () => {
		// Limpiar caché antes de hacer fetch para forzar actualización desde servidor
		if (cacheKey) {
			removeSessionCache(cacheKey);
		}
		await fetchCurriculum(true); // Forzar refresh
	}, [fetchCurriculum, cacheKey]);

	useEffect(() => {
		// Pre-cargar desde cache si existe
		if (!initialized.current) {
			if (cacheKey) {
				const cached = getSessionCache(cacheKey);
				if (cached?.data) {
					setCurriculum(cached.data);
					setLoading(false);
				} else {
					fetchCurriculum();
				}
			} else {
				fetchCurriculum();
			}
			initialized.current = true;
		} else {
			fetchCurriculum();
		}
	}, [fetchCurriculum, cacheKey]);

	return {
		curriculum,
		loading,
		error,
		saving,
		saveOrUpdateCurriculum,
		deleteCurriculum,
		updateEstado,
		updateVisibilidad,
		refreshCurriculum,
		hasCurriculum: !!curriculum,
	};
};
