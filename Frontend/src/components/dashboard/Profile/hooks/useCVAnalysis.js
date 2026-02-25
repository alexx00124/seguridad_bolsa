import { useCallback, useEffect, useRef, useState } from "react";
import { cvAnalysisAPI } from "../api/cv-analysis.api";

const POLL_INTERVAL_MS = 1500;
const TERMINAL_STATES = new Set(["completed", "failed"]);

const resolveApiError = (error, fallback) =>
	error?.response?.data?.error?.message ||
	error?.response?.data?.message ||
	error?.message ||
	fallback;

const normalizeStatus = (status) => {
	if (!status) {
		return "processing";
	}
	return String(status).trim().toLowerCase();
};

export const useCVAnalysis = () => {
	const [analysis, setAnalysis] = useState(null);
	const [latest, setLatest] = useState(null);
	const [history, setHistory] = useState([]);
	const [historyPagination, setHistoryPagination] = useState({
		page: 1,
		limit: 5,
		total: 0,
		totalPages: 1,
	});
	const [limits, setLimits] = useState(null);
	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const [error, setError] = useState(null);
	const pollRef = useRef(null);

	const stopPolling = useCallback(() => {
		if (pollRef.current) {
			window.clearInterval(pollRef.current);
			pollRef.current = null;
		}
	}, []);

	const fetchLimits = useCallback(async () => {
		try {
			const data = await cvAnalysisAPI.getMyAnalysisLimits();
			setLimits(data);
		} catch (_error) {}
	}, []);

	const fetchHistory = useCallback(
		async ({ source = "internal", page = 1, limit = 5 } = {}) => {
			try {
				const data = await cvAnalysisAPI.getAnalysisHistory({
					source,
					page,
					limit,
				});
				setHistory(Array.isArray(data?.items) ? data.items : []);
				setHistoryPagination(
					data?.pagination || {
						page,
						limit,
						total: 0,
						totalPages: 1,
					},
				);
			} catch (_error) {}
		},
		[],
	);

	const fetchLatestAnalysis = useCallback(async (source = "internal") => {
		try {
			const data = await cvAnalysisAPI.getLatestAnalysis(source);
			setLatest(data);
			if (data?.exists && data?.analysisId) {
				const details = await cvAnalysisAPI.getAnalysisById(data.analysisId);
				setAnalysis(details);
				const status = normalizeStatus(details?.status);
				setIsAnalyzing(!TERMINAL_STATES.has(status));
				return;
			}
			setAnalysis(null);
			setIsAnalyzing(false);
		} catch (_error) {}
	}, []);

	const pollAnalysis = useCallback(
		(analysisId, source) => {
			stopPolling();
			pollRef.current = window.setInterval(async () => {
				try {
					const data = await cvAnalysisAPI.getAnalysisById(analysisId);
					setAnalysis(data);
					const status = normalizeStatus(data?.status);
					if (TERMINAL_STATES.has(status)) {
						setIsAnalyzing(false);
						stopPolling();
						await Promise.all([
							fetchLimits(),
							fetchLatestAnalysis(source),
							fetchHistory({ source }),
						]);
					}
				} catch (_error) {
					setIsAnalyzing(false);
					stopPolling();
				}
			}, POLL_INTERVAL_MS);
		},
		[fetchHistory, fetchLatestAnalysis, fetchLimits, stopPolling],
	);

	const requestAnalysis = useCallback(
		async ({ source = "internal", forceReanalyze = false } = {}) => {
			setError(null);
			setIsAnalyzing(true);
			try {
				const data = await cvAnalysisAPI.createAnalysis({
					source,
					forceReanalyze,
				});
				setLatest({
					exists: true,
					analysisId: data.analysisId,
					status: data.status,
					completedAt: null,
					summary: null,
				});
				pollAnalysis(data.analysisId, source);
				return { success: true, data };
			} catch (requestError) {
				setIsAnalyzing(false);
				const message = resolveApiError(
					requestError,
					"No fue posible iniciar el analisis.",
				);
				setError(message);
				await fetchLimits();
				return { success: false, error: message };
			}
		},
		[fetchLimits, pollAnalysis],
	);

	const rerunAnalysis = useCallback(
		async ({ analysisId, source = "internal" }) => {
			if (!analysisId) {
				return requestAnalysis({ source, forceReanalyze: true });
			}
			setError(null);
			setIsAnalyzing(true);
			try {
				const data = await cvAnalysisAPI.rerunAnalysis(analysisId);
				setLatest({
					exists: true,
					analysisId: data.analysisId,
					status: data.status,
					completedAt: null,
					summary: null,
				});
				pollAnalysis(data.analysisId, source);
				return { success: true, data };
			} catch (rerunError) {
				setIsAnalyzing(false);
				const message = resolveApiError(
					rerunError,
					"No fue posible re-ejecutar el analisis.",
				);
				setError(message);
				await fetchLimits();
				return { success: false, error: message };
			}
		},
		[fetchLimits, pollAnalysis, requestAnalysis],
	);

	useEffect(() => {
		fetchLimits();
		fetchHistory({ source: "internal" });
		return () => {
			stopPolling();
		};
	}, [fetchHistory, fetchLimits, stopPolling]);

	return {
		analysis,
		latest,
		history,
		historyPagination,
		limits,
		isAnalyzing,
		error,
		setError,
		fetchLimits,
		fetchLatestAnalysis,
		fetchHistory,
		requestAnalysis,
		rerunAnalysis,
	};
};
