import { useTheme } from "../../../../hooks/useTheme.jsx";

const STATUS_LABELS = {
	processing: "En proceso",
	completed: "Completado",
	failed: "Fallido",
};

const SOURCE_LABELS = {
	internal: "CV escrito",
	pdf: "PDF",
};

const formatDate = (value) => {
	if (!value) {
		return "-";
	}
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return "-";
	}
	return date.toLocaleString("es-CO");
};

const MetricCard = ({ label, value, tone }) => (
	<div className={`rounded-lg border px-4 py-3 ${tone}`}>
		<p className="text-xs uppercase tracking-wide opacity-80">{label}</p>
		<p className="text-2xl font-semibold mt-1">
			{typeof value === "number" ? `${value}%` : value || "-"}
		</p>
	</div>
);

const formatDelta = (value) => {
	if (typeof value !== "number") {
		return "-";
	}
	if (value === 0) {
		return "0";
	}
	return value > 0 ? `+${value}` : `${value}`;
};

const buildDelta = (history) => {
	const completed = (history || []).filter(
		(item) => item.status === "completed",
	);
	if (completed.length < 2) {
		return null;
	}
	const current = completed[0]?.summary || {};
	const previous = completed[1]?.summary || {};
	if (
		typeof current.completenessScore !== "number" ||
		typeof previous.completenessScore !== "number" ||
		typeof current.qualityScore !== "number" ||
		typeof previous.qualityScore !== "number"
	) {
		return null;
	}
	return {
		completeness: Math.round(
			current.completenessScore - previous.completenessScore,
		),
		quality: Math.round(current.qualityScore - previous.qualityScore),
	};
};

export const CVAnalysisPanel = ({
	analysis,
	latest,
	history,
	historyPagination,
	error,
	isAnalyzing,
	onApplyRecommendation,
	onHistoryPageChange,
}) => {
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();
	const currentStatus = analysis?.status || latest?.status || null;
	const summary = analysis?.summary || latest?.summary || null;
	const delta = buildDelta(history);
	const sections = Array.isArray(analysis?.sections) ? analysis.sections : [];
	const ats = analysis?.ats || {
		presentKeywords: [],
		missingKeywords: [],
		suggestedKeywords: [],
	};

	return (
		<div
			className={`rounded-lg border p-5 ${theme.border} ${isDark ? "bg-gray-900/30" : "bg-gray-50"}`}
		>
			<div className="flex flex-wrap justify-between items-center gap-3">
				<div>
					<h3 className={`text-lg font-semibold ${theme.text}`}>
						Analisis de CV
					</h3>
					<p className={`text-sm ${theme.textSecondary}`}>
						Estado:{" "}
						<strong>{STATUS_LABELS[currentStatus] || "Sin ejecutar"}</strong>
						{latest?.completedAt
							? ` - Ultimo analisis: ${formatDate(latest.completedAt)}`
							: ""}
					</p>
				</div>
				{isAnalyzing && (
					<div className="flex items-center text-sm">
						<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
						Analizando informacion del CV...
					</div>
				)}
			</div>

			{error && (
				<div
					className={`mt-4 rounded-lg border p-3 text-sm ${isDark ? "border-red-700 bg-red-900/20 text-red-200" : "border-red-200 bg-red-50 text-red-700"}`}
				>
					{error}
				</div>
			)}

			<div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
				<MetricCard
					label="Completitud"
					value={summary?.completenessScore}
					tone={
						isDark
							? "border-blue-700/50 bg-blue-900/20 text-blue-100"
							: "border-blue-200 bg-blue-50 text-blue-700"
					}
				/>
				<MetricCard
					label="Calidad"
					value={summary?.qualityScore}
					tone={
						isDark
							? "border-green-700/50 bg-green-900/20 text-green-100"
							: "border-green-200 bg-green-50 text-green-700"
					}
				/>
				<MetricCard
					label="Nivel"
					value={summary?.overallLabel || null}
					tone={
						isDark
							? "border-amber-700/50 bg-amber-900/20 text-amber-100"
							: "border-amber-200 bg-amber-50 text-amber-700"
					}
				/>
			</div>

			{delta && (
				<div className={`mt-3 rounded-lg border p-3 text-sm ${theme.border}`}>
					<p className={`font-medium ${theme.text}`}>
						Comparativo vs analisis anterior
					</p>
					<p className={`${theme.textSecondary} mt-1`}>
						Completitud: <strong>{formatDelta(delta.completeness)}</strong>{" "}
						puntos - Calidad: <strong>{formatDelta(delta.quality)}</strong>{" "}
						puntos
					</p>
				</div>
			)}

			<div className="mt-5">
				<h4 className={`font-medium ${theme.text}`}>Secciones a mejorar</h4>
				{sections.length === 0 ? (
					<p className={`text-sm mt-2 ${theme.textSecondary}`}>
						Ejecuta el analisis para ver recomendaciones por seccion.
					</p>
				) : (
					<div className="space-y-3 mt-3">
						{sections.map((section) => (
							<div
								key={`${section.section}-${section.score}`}
								className={`rounded-lg border p-3 ${theme.border} ${isDark ? "bg-gray-800/60" : "bg-white"}`}
							>
								<div className="flex justify-between items-center gap-3">
									<p className={`font-medium ${theme.text}`}>
										{section.section}
									</p>
									<span className={`text-sm ${theme.textSecondary}`}>
										{section.score}%
									</span>
								</div>
								{Array.isArray(section.recommendations) &&
									section.recommendations.length > 0 && (
										<div className="mt-2 space-y-2">
											{section.recommendations.map((recommendation) => (
												<div
													key={`${section.section}-${recommendation.title}-${recommendation.action}`}
													className={`rounded border p-2 text-sm ${theme.border}`}
												>
													<p className={`font-medium ${theme.text}`}>
														{recommendation.title}
													</p>
													<p className={`${theme.textSecondary}`}>
														{recommendation.action}
													</p>
													{recommendation.suggestedText && (
														<button
															type="button"
															onClick={() =>
																onApplyRecommendation(
																	section.section,
																	recommendation.suggestedText,
																	recommendation.mode || "replace",
																)
															}
															className={`mt-2 px-3 py-1.5 rounded text-xs border ${theme.buttonSecondary}`}
														>
															Aplicar sugerencia al borrador
														</button>
													)}
												</div>
											))}
										</div>
									)}
							</div>
						))}
					</div>
				)}
			</div>

			<div className="mt-5">
				<h4 className={`font-medium ${theme.text}`}>Palabras clave ATS</h4>
				<div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
					<div className={`rounded-lg border p-3 ${theme.border}`}>
						<p className={`font-medium ${theme.text}`}>Recomendadas</p>
						<p className={`${theme.textSecondary} mt-1`}>
							{(ats.suggestedKeywords || []).join(", ") ||
								"Sin recomendaciones por ahora."}
						</p>
					</div>
					<div className={`rounded-lg border p-3 ${theme.border}`}>
						<p className={`font-medium ${theme.text}`}>Faltantes detectadas</p>
						<p className={`${theme.textSecondary} mt-1`}>
							{(ats.missingKeywords || []).join(", ") ||
								"No se detectaron faltantes."}
						</p>
					</div>
				</div>
			</div>

			<div className="mt-5">
				<h4 className={`font-medium ${theme.text}`}>Historial de analisis</h4>
				{Array.isArray(history) && history.length > 0 ? (
					<>
						<div className="mt-2 space-y-2">
							{history.map((item) => (
								<div
									key={item.analysisId}
									className={`rounded-lg border px-3 py-2 text-sm ${theme.border}`}
								>
									<div className="flex flex-wrap justify-between gap-2">
										<p className={`${theme.text}`}>
											<strong>
												{SOURCE_LABELS[item.source] || item.source}
											</strong>{" "}
											- {STATUS_LABELS[item.status] || item.status}
										</p>
										<p className={theme.textSecondary}>
											{formatDate(item.completedAt || item.createdAt)}
										</p>
									</div>
									<p className={`mt-1 ${theme.textSecondary}`}>
										Completitud:{" "}
										{typeof item?.summary?.completenessScore === "number"
											? `${item.summary.completenessScore}%`
											: "-"}{" "}
										- Calidad:{" "}
										{typeof item?.summary?.qualityScore === "number"
											? `${item.summary.qualityScore}%`
											: "-"}
									</p>
								</div>
							))}
						</div>
						{historyPagination?.totalPages > 1 && (
							<div className="mt-3 flex items-center justify-end gap-2 text-sm">
								<button
									type="button"
									onClick={() =>
										onHistoryPageChange(Math.max(1, historyPagination.page - 1))
									}
									disabled={historyPagination.page <= 1}
									className={`px-3 py-1 rounded border disabled:opacity-50 ${theme.buttonSecondary}`}
								>
									Anterior
								</button>
								<span className={theme.textSecondary}>
									Pagina {historyPagination.page} de{" "}
									{historyPagination.totalPages}
								</span>
								<button
									type="button"
									onClick={() =>
										onHistoryPageChange(
											Math.min(
												historyPagination.totalPages,
												historyPagination.page + 1,
											),
										)
									}
									disabled={
										historyPagination.page >= historyPagination.totalPages
									}
									className={`px-3 py-1 rounded border disabled:opacity-50 ${theme.buttonSecondary}`}
								>
									Siguiente
								</button>
							</div>
						)}
					</>
				) : (
					<p className={`text-sm mt-2 ${theme.textSecondary}`}>
						Aun no hay historial de analisis para esta fuente.
					</p>
				)}
			</div>
		</div>
	);
};
