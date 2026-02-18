import { useCallback, useEffect, useState } from "react";
import { uploadsAPI } from "../api/uploads.api";
import { useAuth } from "../../../../hooks/useAuth";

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

export const useGeneratedCurriculumPdf = () => {
	const { user } = useAuth();
	const userId = user?.data?.id || user?.id || null;
	const cacheKey = userId ? `bolsa_empleo_generated_pdf_${userId}` : null;

	const [pdfUrl, setPdfUrl] = useState(null);
	const [pdfDataUrl, setPdfDataUrl] = useState(null);
	const [loading, setLoading] = useState(false);
	const [generating, setGenerating] = useState(false);
	const [error, setError] = useState(null);

	const fetchGeneratedPdf = useCallback(
		async (forceRefresh = false) => {
			if (!userId) {
				setPdfUrl(null);
				setPdfDataUrl(null);
				return;
			}

			try {
				setLoading(true);
				setError(null);

				if (cacheKey && !forceRefresh) {
					const cached = getSessionCache(cacheKey);
					if (cached?.dataUrl) {
						setPdfDataUrl(cached.dataUrl);
						setPdfUrl(cached.url || null);
						return;
					}
				}

				const blob = await uploadsAPI.getGeneratedCurriculumPdfContent();
				if (!blob || blob.size === 0) {
					setPdfUrl(null);
					setPdfDataUrl(null);
					if (cacheKey) removeSessionCache(cacheKey);
					return;
				}

				const blobToUse =
					blob.type === "application/pdf"
						? blob
						: new Blob([blob], { type: "application/pdf" });

				const blobUrl = URL.createObjectURL(blobToUse);
				setPdfUrl(blobUrl);

				const dataUrl = await new Promise((resolve, reject) => {
					const reader = new FileReader();
					reader.onloadend = () => resolve(reader.result);
					reader.onerror = reject;
					reader.readAsDataURL(blobToUse);
				});
				setPdfDataUrl(dataUrl);

				if (cacheKey) {
					setSessionCache(cacheKey, {
						url: blobUrl,
						dataUrl,
						timestamp: Date.now(),
					});
				}
			} catch (err) {
				if (err.response?.status === 404) {
					setPdfUrl(null);
					setPdfDataUrl(null);
					setError(null);
					if (cacheKey) removeSessionCache(cacheKey);
				} else {
					setError("Error al cargar el PDF generado");
					setPdfUrl(null);
					setPdfDataUrl(null);
				}
			} finally {
				setLoading(false);
			}
		},
		[userId, cacheKey],
	);

	const generatePdf = useCallback(async () => {
		if (!userId) {
			return { success: false, error: "Usuario no autenticado" };
		}
		setGenerating(true);
		setError(null);
		try {
			await uploadsAPI.generateCurriculumPdf();
			if (cacheKey) removeSessionCache(cacheKey);
			await fetchGeneratedPdf(true);
			return { success: true };
		} catch (err) {
			const errorMsg =
				err.response?.data?.error?.message ||
				err.response?.data?.message ||
				"Error al generar el PDF";
			setError(errorMsg);
			return { success: false, error: errorMsg };
		} finally {
			setGenerating(false);
		}
	}, [userId, cacheKey, fetchGeneratedPdf]);

	useEffect(() => {
		if (cacheKey) {
			fetchGeneratedPdf();
		}
		return () => {
			if (pdfUrl?.startsWith("blob:")) {
				const cached = cacheKey ? getSessionCache(cacheKey) : null;
				if (!cached || pdfUrl !== cached.url) {
					try {
						URL.revokeObjectURL(pdfUrl);
					} catch {}
				}
			}
		};
	}, [cacheKey, fetchGeneratedPdf, pdfUrl]);

	const refreshGeneratedPdf = async () => {
		if (cacheKey) removeSessionCache(cacheKey);
		await fetchGeneratedPdf(true);
	};

	return {
		pdfUrl,
		pdfDataUrl,
		loading,
		error,
		generating,
		generatePdf,
		refreshGeneratedPdf,
	};
};
