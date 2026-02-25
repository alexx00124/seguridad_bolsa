import { useTheme } from "../../../../hooks/useTheme.jsx";

export const AIActionsSection = ({
	isEditing,
	hasPDF,
	analysisSource,
	setAnalysisSource,
	isAnalyzing,
	hasAnalysis,
	isSubmitting,
	saving,
	hasCurriculum,
	handleAnalyze,
	handleRerunAnalysis,
	handleDelete,
	handleSubmit,
	setIsEditing,
	handleRefresh,
}) => {
	const { getThemeClasses } = useTheme();
	const theme = getThemeClasses();

	return (
		<>
			{/* Botones de acción principales */}
			<div
				className={`flex justify-between items-center pt-6 border-t ${theme.border}`}
			>
				{!isEditing && (
					<div className="flex flex-wrap gap-2 sm:gap-3 items-center">
						{/* Botón de refrescar */}
						<button
							type="button"
							onClick={handleRefresh}
							disabled={isSubmitting}
							className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 ${theme.highlightButton} disabled:opacity-50 flex items-center`}
							title="Refrescar información del currículum"
						>
							<svg
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<title>Refrescar</title>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
								/>
							</svg>
							<span className="hidden sm:inline">Refrescar</span>
						</button>
						<select
							value={analysisSource}
							onChange={(event) => setAnalysisSource(event.target.value)}
							className={`px-3 py-2 text-sm rounded-lg border ${theme.border} ${theme.bgInput || ""}`}
						>
							<option value="internal">Analizar CV escrito</option>
							<option value="pdf" disabled={!hasPDF}>
								Analizar PDF{!hasPDF ? " (no disponible)" : ""}
							</option>
						</select>
						<button
							type="button"
							onClick={hasAnalysis ? handleRerunAnalysis : handleAnalyze}
							disabled={
								isAnalyzing ||
								isSubmitting ||
								(analysisSource === "pdf" && !hasPDF)
							}
							className={`px-4 sm:px-6 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 ${theme.button} disabled:opacity-50 flex items-center`}
						>
							{isAnalyzing ? (
								<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
							) : (
								<svg
									className="w-4 h-4 mr-2"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<title>Analizar CV</title>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M9 17v-2m3 2v-6m3 6v-4M9 8h6m-8 12h10a2 2 0 002-2V6a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2z"
									/>
								</svg>
							)}
							<span className="hidden sm:inline">
								{isAnalyzing
									? "Analizando..."
									: hasAnalysis
										? "Reanalizar"
										: "Analizar CV"}
							</span>
							<span className="sm:hidden">
								{isAnalyzing ? "..." : hasAnalysis ? "Re" : "Analizar"}
							</span>
						</button>
						{hasPDF && (
							<button
								type="button"
								onClick={() => setAnalysisSource("pdf")}
								disabled={isSubmitting}
								className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 ${theme.buttonSecondary} disabled:opacity-50 flex items-center`}
							>
								Usar fuente PDF
							</button>
						)}
						<button
							type="button"
							onClick={() => setIsEditing(true)}
							className={`px-4 sm:px-6 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 ${theme.buttonSecondary} flex items-center`}
							disabled={isSubmitting}
						>
							<svg
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<title>Editar</title>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
								/>
							</svg>
							<span className="hidden sm:inline">Editar</span>
						</button>
					</div>
				)}
			</div>

			{/* Botones de acción cuando está editando */}
			{isEditing && (
				<div
					className={`flex justify-end flex-wrap gap-2 sm:gap-4 pt-6 border-t ${theme.border}`}
				>
					<button
						type="button"
						onClick={handleSubmit}
						disabled={isSubmitting || saving}
						className={`px-4 sm:px-6 py-3 text-sm font-medium rounded-lg border disabled:opacity-50 flex items-center transition-colors duration-200 ${theme.button}`}
					>
						{(isSubmitting || saving) && (
							<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
						)}
						<svg
							className="w-4 h-4 mr-2"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<title>Guardar</title>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M5 13l4 4L19 7"
							/>
						</svg>
						<span className="hidden sm:inline">
							{isSubmitting || saving ? "Guardando..." : "Guardar Curriculum"}
						</span>
						<span className="sm:hidden">
							{isSubmitting || saving ? "Guardando..." : "Guardar"}
						</span>
					</button>
					{hasCurriculum && (
						<button
							type="button"
							onClick={handleDelete}
							disabled={saving}
							className={`px-4 sm:px-6 py-3 text-sm font-medium rounded-lg border disabled:opacity-50 transition-colors duration-200 flex items-center ${theme.buttonDanger}`}
						>
							<svg
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<title>Eliminar</title>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
								/>
							</svg>
							<span className="hidden sm:inline">
								{saving ? "Eliminando..." : "Eliminar"}
							</span>
							<span className="sm:hidden">
								{saving ? "Eliminando..." : "Eliminar"}
							</span>
						</button>
					)}
				</div>
			)}

			{!hasPDF && !isEditing && (
				<p className={`text-xs mt-3 ${theme.textSecondary}`}>
					Tip: sube un PDF si quieres ejecutar analisis por fuente PDF.
				</p>
			)}
		</>
	);
};
