import { useTheme } from "../../../../hooks/useTheme.jsx";

export const AIActionsSection = ({
	isEditing,
	hasPDF,
	isProcessingAI,
	isSubmitting,
	saving,
	hasCurriculum,
	showConfirmDialog,
	setShowConfirmDialog,
	handleAIProcess,
	handleDelete,
	handleSaveDraft,
	handleMarkReady,
	processWithAI,
	setIsEditing,
	handleRefresh,
}) => {
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();
	const lightPrimaryBlueButton = "text-white bg-blue-950 hover:bg-blue-900";

	return (
		<>
			{/* Botones de acción principales */}
			<div
				className={`flex justify-between items-center pt-6 border-t ${theme.border}`}
			>
				{!isEditing && (
					<div className="flex flex-wrap gap-2 sm:gap-3">
						{/* Botón de refrescar */}
						<button
							type="button"
							onClick={handleRefresh}
							disabled={isSubmitting}
							className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
								isDark
									? "text-blue-100 bg-blue-700 hover:bg-blue-600"
									: lightPrimaryBlueButton
							} disabled:opacity-50 flex items-center`}
							title="Refrescar información del currículum"
						>
							<svg
								aria-hidden="true"
								focusable="false"
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
								/>
							</svg>
							<span className="hidden sm:inline">Refrescar</span>
						</button>
						{hasPDF && (
							<button
								type="button"
								onClick={handleAIProcess}
								disabled={isProcessingAI || isSubmitting}
								className={`px-4 sm:px-6 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
									isDark
										? "text-purple-100 bg-purple-700 hover:bg-purple-600 disabled:bg-purple-800 disabled:text-purple-300"
										: "text-white bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 disabled:text-purple-500"
								} disabled:opacity-50 flex items-center`}
							>
								{isProcessingAI ? (
									<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
								) : (
									<svg
										aria-hidden="true"
										focusable="false"
										className="w-4 h-4 mr-2"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
										/>
									</svg>
								)}
								<span className="hidden sm:inline">
									{isProcessingAI ? "Procesando..." : "Llenar con IA"}
								</span>
								<span className="sm:hidden">
									{isProcessingAI ? "IA..." : "IA"}
								</span>
							</button>
						)}
						<button
							type="button"
							onClick={() => setIsEditing(true)}
							className={`px-4 sm:px-6 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
								isDark
									? "text-gray-100 bg-gray-700 hover:bg-gray-600"
									: lightPrimaryBlueButton
							} flex items-center`}
							disabled={isSubmitting}
						>
							<svg
								aria-hidden="true"
								focusable="false"
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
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
						onClick={handleSaveDraft}
						disabled={isSubmitting || saving}
						className={`px-4 sm:px-6 py-3 text-sm font-medium ${
							isDark
								? "text-gray-100 bg-gray-700 hover:bg-gray-600"
								: lightPrimaryBlueButton
						} rounded-lg disabled:opacity-50 flex items-center transition-colors duration-200`}
					>
						{(isSubmitting || saving) && (
							<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
						)}
						<svg
							aria-hidden="true"
							focusable="false"
							className="w-4 h-4 mr-2"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M5 13l4 4L19 7"
							/>
						</svg>
						<span className="hidden sm:inline">
							{isSubmitting || saving ? "Guardando..." : "Guardar borrador"}
						</span>
						<span className="sm:hidden">
							{isSubmitting || saving ? "Guardando..." : "Borrador"}
						</span>
					</button>
					<button
						type="button"
						onClick={handleMarkReady}
						disabled={isSubmitting || saving}
						className={`px-4 sm:px-6 py-3 text-sm font-medium ${isDark ? "text-green-100 bg-green-700 hover:bg-green-600" : "text-white bg-green-600 hover:bg-green-700"} rounded-lg disabled:opacity-50 flex items-center transition-colors duration-200`}
					>
						{(isSubmitting || saving) && (
							<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
						)}
						<svg
							aria-hidden="true"
							focusable="false"
							className="w-4 h-4 mr-2"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
						<span className="hidden sm:inline">
							{isSubmitting || saving ? "Validando..." : "Marcar lista"}
						</span>
						<span className="sm:hidden">
							{isSubmitting || saving ? "Validando..." : "Lista"}
						</span>
					</button>
					{hasCurriculum && (
						<button
							type="button"
							onClick={handleDelete}
							disabled={saving}
							className={`px-4 sm:px-6 py-3 text-sm font-medium ${isDark ? "text-red-100 bg-red-800 hover:bg-red-700" : "text-white bg-red-600 hover:bg-red-700"} rounded-lg disabled:opacity-50 transition-colors duration-200 flex items-center`}
						>
							<svg
								aria-hidden="true"
								focusable="false"
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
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

			{/* Diálogo de confirmación para IA */}
			{showConfirmDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div
						className={`${isDark ? "bg-gray-800" : "bg-white"} rounded-lg p-6 max-w-md w-full mx-4 shadow-xl`}
					>
						<div className="flex items-center mb-4">
							<svg
								aria-hidden="true"
								focusable="false"
								className="w-6 h-6 text-yellow-500 mr-3"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z"
								/>
							</svg>
							<h3 className={`text-lg font-semibold ${theme.text}`}>
								Confirmar procesamiento con IA
							</h3>
						</div>

						<div className="mb-6">
							<p className={`${theme.textSecondary} mb-3`}>
								Ya tienes información en algunos campos. ¿Deseas que la IA
								sobrescriba los datos existentes?
							</p>
							<div
								className={`${isDark ? "bg-yellow-900/20" : "bg-yellow-50"} border ${isDark ? "border-yellow-800" : "border-yellow-200"} rounded-lg p-3`}
							>
								<p
									className={`text-sm ${isDark ? "text-yellow-200" : "text-yellow-800"}`}
								>
									<strong>Nota:</strong> La IA solo procesa texto del PDF, no
									imágenes. Los campos vacíos se llenarán automáticamente.
								</p>
							</div>
						</div>

						<div className="flex justify-end space-x-3">
							<button
								type="button"
								onClick={() => setShowConfirmDialog(false)}
								className={`px-4 py-2 text-sm font-medium ${isDark ? "text-gray-100 bg-gray-700 hover:bg-gray-600" : "text-gray-800 bg-gray-100 hover:bg-gray-200"} rounded-lg transition-colors duration-200`}
							>
								Cancelar
							</button>
							<button
								type="button"
								onClick={processWithAI}
								className={`px-4 py-2 text-sm font-medium ${isDark ? "text-purple-100 bg-purple-700 hover:bg-purple-600" : "text-white bg-purple-600 hover:bg-purple-700"} rounded-lg transition-colors duration-200`}
							>
								Continuar con IA
							</button>
						</div>
					</div>
				</div>
			)}
		</>
	);
};
