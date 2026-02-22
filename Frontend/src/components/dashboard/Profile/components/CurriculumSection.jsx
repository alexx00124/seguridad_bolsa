import { useState } from "react";
import { useCurriculum } from "../hooks/useCurriculum.js";
import { useGeneratedCurriculumPdf } from "../hooks/useGeneratedCurriculumPdf.js";
import { useTheme } from "../../../../hooks/useTheme.jsx";

// Componente para visualizar PDFs de manera robusta
const PDFViewer = ({ curriculumUrl, curriculumDataUrl }) => {
	const [hasError, setHasError] = useState(false);
	const [isLoading, setIsLoading] = useState(true);

	const handleLoad = () => {
		setIsLoading(false);
		setHasError(false);
	};

	const handleError = () => {
		setIsLoading(false);
		setHasError(true);
	};

	const effectiveUrl = curriculumDataUrl || curriculumUrl;

	if (hasError) {
		return (
			<div className="flex flex-col items-center justify-center h-full bg-gray-50 text-gray-500">
				<svg
					aria-hidden="true"
					focusable="false"
					className="h-12 w-12 mb-4"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
					/>
				</svg>
				<p className="text-sm font-medium mb-2">
					No se puede mostrar el documento
				</p>
				<a
					href={effectiveUrl}
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
				>
					Abrir documento
					<svg
						aria-hidden="true"
						focusable="false"
						className="ml-1 h-4 w-4"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
						/>
					</svg>
				</a>
			</div>
		);
	}

	return (
		<div className="relative h-full">
			{isLoading && (
				<div className="absolute inset-0 flex items-center justify-center bg-gray-50">
					<div className="flex items-center space-x-2 text-gray-500">
						<svg
							aria-hidden="true"
							focusable="false"
							className="animate-spin h-5 w-5"
							fill="none"
							viewBox="0 0 24 24"
						>
							<circle
								className="opacity-25"
								cx="12"
								cy="12"
								r="10"
								stroke="currentColor"
								strokeWidth="4"
							></circle>
							<path
								className="opacity-75"
								fill="currentColor"
								d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
							></path>
						</svg>
						<span className="text-sm">Cargando documento...</span>
					</div>
				</div>
			)}
			<embed
				src={`${effectiveUrl}#toolbar=0&navpanes=0&scrollbar=0`}
				type="application/pdf"
				width="100%"
				height="100%"
				onLoad={handleLoad}
				onError={handleError}
				className="block"
			/>
		</div>
	);
};

export const CurriculumSection = () => {
	const {
		curriculumUrl,
		curriculumDataUrl,
		curriculumMimeType,
		uploading,
		error,
		uploadCurriculum,
		deleteCurriculum,
		clearError,
	} = useCurriculum();
	const {
		pdfUrl: generatedPdfUrl,
		pdfDataUrl: generatedPdfDataUrl,
		loading: generatedLoading,
		error: generatedError,
		generating,
		generatePdf,
	} = useGeneratedCurriculumPdf();
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();
	const lightBluePanel = "border border-blue-100 bg-white rounded-lg p-4";
	const lightPrimaryButton =
		"bg-yellow-400 text-slate-900 hover:bg-yellow-300 disabled:opacity-50";
	const lightSecondaryButton =
		"bg-blue-950 text-white hover:bg-blue-900 border border-blue-900";
	const lightDangerButton = "bg-red-600 text-white hover:bg-red-700";

	const [isDeleting, setIsDeleting] = useState(false);

	const handleCurriculumUpload = async (event) => {
		const file = event.target.files[0];
		if (!file) return;

		if (uploading || isDeleting) {
			return;
		}

		clearError();
		await uploadCurriculum(file);
		event.target.value = "";
	};

	const handleDeleteCurriculum = async () => {
		if (uploading || isDeleting) {
			return;
		}

		if (window.confirm("¿Confirmas que deseas eliminar tu currículum?")) {
			setIsDeleting(true);
			try {
				await deleteCurriculum();
			} finally {
				setIsDeleting(false);
			}
		}
	};

	const isOperationInProgress = uploading || isDeleting;

	return (
		<div className="space-y-6">
			<div
				className={`border ${isDark ? theme.border : "border-blue-100"} ${
					isDark ? "bg-gray-800" : "bg-white"
				} rounded-lg p-4`}
			>
				<div className="flex items-center justify-between gap-3">
					<div>
						<h4 className={`text-sm font-semibold ${theme.text}`}>
							PDF generado
						</h4>
						<p className={`text-xs ${theme.textSecondary}`}>
							Se crea con la informacion de tu hoja de vida
						</p>
					</div>
					<button
						type="button"
						onClick={generatePdf}
						disabled={generating || generatedLoading}
						className={`px-3 py-2 text-xs font-medium rounded-md transition-colors ${
							isDark
								? "bg-gray-700 text-gray-100 hover:bg-gray-600"
								: lightPrimaryButton
						} disabled:opacity-50`}
					>
						{generating
							? "Generando..."
							: generatedPdfUrl
								? "Regenerar"
								: "Generar"}
					</button>
				</div>

				{generatedError && (
					<p
						className={`mt-3 text-xs ${isDark ? "text-red-300" : "text-red-600"}`}
					>
						{generatedError}
					</p>
				)}

				{generatedPdfUrl ? (
					<div className="mt-4 space-y-3">
						<div className="flex flex-col gap-2">
							<a
								href={generatedPdfDataUrl || generatedPdfUrl}
								target="_blank"
								rel="noopener noreferrer"
								className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md ${
									isDark
										? "bg-gray-700 text-gray-100 hover:bg-gray-600"
										: lightSecondaryButton
								}`}
							>
								Ver PDF generado
							</a>
							<a
								href={generatedPdfDataUrl || generatedPdfUrl}
								download
								className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md ${
									isDark
										? "bg-gray-700 text-gray-100 hover:bg-gray-600"
										: lightSecondaryButton
								}`}
							>
								Descargar
							</a>
						</div>
						<div
							className={`border ${theme.border} rounded-lg overflow-hidden h-64`}
						>
							<PDFViewer
								curriculumUrl={generatedPdfUrl}
								curriculumDataUrl={generatedPdfDataUrl}
							/>
						</div>
					</div>
				) : (
					<p className={`mt-3 text-xs ${theme.textMuted}`}>
						Aun no se ha generado un PDF desde tu hoja de vida.
					</p>
				)}
			</div>
			{error && (
				<div
					className={`p-4 rounded-lg ${isDark ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200"} border`}
				>
					<div className="flex items-start">
						<div className="flex-shrink-0">
							<svg
								aria-hidden="true"
								focusable="false"
								className={`h-5 w-5 ${isDark ? "text-gray-300" : "text-gray-700"}`}
								viewBox="0 0 20 20"
								fill="currentColor"
							>
								<path
									fillRule="evenodd"
									d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
									clipRule="evenodd"
								/>
							</svg>
						</div>
						<div className="ml-3">
							<p className={`text-sm ${theme.text}`}>{error}</p>
						</div>
					</div>
				</div>
			)}

			{curriculumUrl ? (
				<div className="space-y-4">
					<div
						className={`${
							isDark
								? `border ${theme.border} bg-gray-800 rounded-lg p-4`
								: lightBluePanel
						}`}
					>
						<div className="flex flex-col gap-4">
							<div className="flex items-center space-x-3">
								<div
									className={`flex-shrink-0 w-10 h-10 ${isDark ? "bg-gray-700" : "bg-gray-200"} rounded-lg flex items-center justify-center`}
								>
									<svg
										aria-hidden="true"
										focusable="false"
										className={`w-5 h-5 ${theme.text}`}
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
										/>
									</svg>
								</div>
								<div className="flex-1 min-w-0">
									<h4 className={`text-sm font-medium ${theme.text}`}>
										Currículum disponible
									</h4>
									<p className={`text-sm ${theme.textSecondary}`}>
										Documento listo para empleadores
									</p>
								</div>
							</div>
							<div className="flex flex-col xs:flex-row gap-2">
								<label
									className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 shadow-sm text-sm leading-4 font-medium rounded-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 transition-colors ${
										isDark
											? "bg-gray-700 text-gray-100 hover:bg-gray-600 focus:ring-gray-600"
											: "bg-yellow-400 text-slate-900 hover:bg-yellow-300 focus:ring-yellow-300"
									}`}
								>
									{uploading ? "Actualizando..." : "Actualizar"}
									<input
										type="file"
										className="sr-only"
										accept=".pdf"
										onChange={handleCurriculumUpload}
										disabled={isOperationInProgress}
									/>
								</label>
								<button
									type="button"
									onClick={handleDeleteCurriculum}
									className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 shadow-sm text-sm leading-4 font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 transition-colors ${
										isDark
											? "bg-red-600 text-white hover:bg-red-500 focus:ring-red-500"
											: `${lightDangerButton} focus:ring-red-500`
									}`}
									disabled={isOperationInProgress}
								>
									{isDeleting ? "Eliminando..." : "Eliminar"}
								</button>
							</div>
						</div>
					</div>

					<div className={`border ${theme.border} rounded-lg overflow-hidden`}>
						<div
							className={`${isDark ? "bg-gray-800" : "bg-gray-50"} px-4 py-3 border-b ${theme.border}`}
						>
							<div className="flex items-center justify-between">
								<h5 className={`text-sm font-medium ${theme.text}`}>
									Vista previa del documento
								</h5>
								<a
									href={curriculumDataUrl || curriculumUrl}
									target="_blank"
									rel="noopener noreferrer"
									className={`inline-flex items-center gap-2 text-sm ${theme.textSecondary} hover:underline`}
								>
									Abrir en nueva ventana
									<svg
										aria-hidden="true"
										focusable="false"
										className="ml-1 h-4 w-4"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
										/>
									</svg>
								</a>
							</div>
						</div>
						<div className={`${isDark ? "bg-gray-800" : "bg-white"} p-4`}>
							<div
								className={`w-full h-96 border ${theme.border} rounded-lg overflow-hidden`}
							>
								{curriculumMimeType?.includes("pdf") ||
								/\.pdf(\?|$)/i.test(curriculumUrl) ? (
									<PDFViewer
										curriculumUrl={curriculumUrl}
										curriculumDataUrl={curriculumDataUrl}
									/>
								) : (
									<div
										className={`flex flex-col items-center justify-center h-full ${isDark ? "bg-gray-800 text-gray-300" : "bg-gray-50 text-gray-600"}`}
									>
										<p className="text-sm mb-3">
											La vista previa está disponible solo para archivos PDF.
										</p>
										<div className="flex flex-col xs:flex-row gap-2">
											<a
												href={curriculumUrl}
												target="_blank"
												rel="noopener noreferrer"
												className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 shadow-sm text-sm leading-4 font-medium rounded-md transition-colors ${
													isDark
														? "bg-gray-700 text-gray-100 hover:bg-gray-600"
														: lightSecondaryButton
												}`}
											>
												Abrir documento
											</a>
											<a
												href={curriculumUrl}
												download
												className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 shadow-sm text-sm leading-4 font-medium rounded-md transition-colors ${
													isDark
														? "bg-gray-700 text-gray-100 hover:bg-gray-600"
														: lightSecondaryButton
												}`}
											>
												Descargar
											</a>
										</div>
									</div>
								)}
							</div>
						</div>
					</div>
				</div>
			) : (
				<div className="text-center">
					<div
						className={`border-2 border-dashed rounded-lg p-12 transition-colors ${isDark ? "border-gray-600 hover:border-gray-500" : "border-gray-300 hover:border-gray-400"}`}
					>
						<svg
							aria-hidden="true"
							focusable="false"
							className="mx-auto h-12 w-12 text-gray-400"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
							/>
						</svg>
						<h3 className={`mt-4 text-lg font-medium ${theme.text}`}>
							Sube tu currículum
						</h3>
						<p
							className={`mt-2 text-sm ${theme.textSecondary} max-w-sm mx-auto`}
						>
							Comparte tu experiencia profesional y académica con los
							empleadores
						</p>
						<div className="mt-6">
							<label
								className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm ${
									isDark
										? "text-gray-100 bg-gray-700 hover:bg-gray-600"
										: "text-slate-900 bg-yellow-400 hover:bg-yellow-300"
								} focus:outline-none focus:ring-2 focus:ring-offset-2 ${
									isDark ? "focus:ring-gray-600" : "focus:ring-yellow-300"
								} disabled:opacity-50 cursor-pointer`}
							>
								{uploading ? (
									<>
										<svg
											aria-hidden="true"
											focusable="false"
											className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
											fill="none"
											viewBox="0 0 24 24"
										>
											<circle
												className="opacity-25"
												cx="12"
												cy="12"
												r="10"
												stroke="currentColor"
												strokeWidth="4"
											></circle>
											<path
												className="opacity-75"
												fill="currentColor"
												d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
											></path>
										</svg>
										Subiendo documento...
									</>
								) : (
									<>
										<svg
											aria-hidden="true"
											focusable="false"
											className="-ml-1 mr-2 h-4 w-4"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
											/>
										</svg>
										Seleccionar archivo
									</>
								)}
								<input
									type="file"
									className="sr-only"
									accept=".pdf"
									onChange={handleCurriculumUpload}
									disabled={isOperationInProgress}
								/>
							</label>
						</div>
						<p className={`mt-3 text-xs ${theme.textMuted}`}>
							Formato: PDF • Tamaño máximo: 10MB
						</p>
					</div>
				</div>
			)}
		</div>
	);
};
