import { useState, useEffect } from "react";
import { useTheme } from "../../../../hooks/useTheme.jsx";
import { useJobAI } from "../hooks/useJobAI.js";

const JobsRightPanel = ({ selectedJob, onCloseDetails }) => {
	const { isDark, getThemeClasses } = useTheme();
	const themeClasses = getThemeClasses();
	const [activeTab, setActiveTab] = useState("details"); // 'details' | 'ai'
	const {
		aiLoading,
		aiError,
		aiData,
		currentJobId,
		enhanceJobDescription,
		fetchExistingAI,
		initializeForJob,
	} = useJobAI();

	const jobId = selectedJob?._id || selectedJob?.id;

	// Detectar cambio de trabajo seleccionado
	useEffect(() => {
		if (jobId && jobId !== currentJobId) {
			initializeForJob(jobId);
			// Si el tab de IA ya está activo cuando cambia el trabajo, cargar automáticamente
			if (activeTab === "ai") {
				// Primero intentar obtener datos existentes, luego generar si es necesario
				fetchExistingAI(jobId).then((existingData) => {
					if (!existingData) {
						enhanceJobDescription(jobId, { force: false });
					}
				});
			}
		}
	}, [
		jobId,
		currentJobId,
		activeTab,
		initializeForJob,
		enhanceJobDescription,
		fetchExistingAI,
	]);

	const handleSelectTab = async (tab) => {
		setActiveTab(tab);
		if (tab === "ai" && jobId) {
			// Disparar automáticamente la generación con IA al cambiar de pestaña
			// Primero intentar obtener datos existentes, luego generar si es necesario
			const existingData = await fetchExistingAI(jobId);
			if (!existingData) {
				await enhanceJobDescription(jobId, { force: false });
			}
		}
	};

	if (!selectedJob) {
		return (
			<div className={`hidden lg:flex lg:w-full flex-col h-full`}>
				<div className="flex-1 flex flex-col items-center justify-center text-center p-8">
					<div className={`${themeClasses.textMuted} mb-4`}>
						<svg
							className="w-20 h-20 mx-auto"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<title>Seleccionar trabajo</title>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={1}
								d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0H8m8 0v2a2 2 0 002 2M8 6v2a2 2 0 002 2h4a2 2 0 002-2V6m0 0H8"
							/>
						</svg>
					</div>
					<h3 className={`text-lg font-medium ${themeClasses.text} mb-2`}>
						Selecciona un trabajo
					</h3>
					<p className={`${themeClasses.textSecondary} text-sm max-w-xs`}>
						Haz clic en cualquier oferta de la lista para ver sus detalles
						completos aquí.
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className={`hidden lg:flex lg:w-full flex-col h-full`}>
			{/* Header del detalle + Tabs */}
			<div className={`p-4 ${themeClasses.border} flex-shrink-0`}>
				<div className="flex items-center justify-between">
					{/* Tabs */}
					<div className="flex items-center gap-2">
						<button
							type="button"
							onClick={() => handleSelectTab("details")}
							className={`px-3 py-1.5 text-sm font-medium rounded-md border transition-colors ${
								activeTab === "details"
									? themeClasses.active
									: isDark
										? "bg-gray-800 text-gray-300 border-gray-600 hover:bg-gray-700"
										: "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
							}`}
						>
							Detalles del Trabajo
						</button>
						<button
							type="button"
							onClick={() => handleSelectTab("ai")}
							className={`px-3 py-1.5 text-sm font-medium rounded-md border transition-colors ${
								activeTab === "ai"
									? themeClasses.active
									: isDark
										? "bg-gray-800 text-gray-300 border-gray-600 hover:bg-gray-700"
										: "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
							}`}
						>
							Detalles IA
						</button>
					</div>

					<button
						type="button"
						onClick={onCloseDetails}
						className="p-1 rounded-md text-red-600 hover:bg-red-50 hover:text-red-700"
					>
						<svg
							className="w-5 h-5"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<title>Cerrar panel</title>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				</div>
			</div>

			{/* Contenido sin scroll independiente */}
			<div className="flex-1 overflow-hidden p-4">
				{activeTab === "details" && (
					<div className="space-y-4">
						{/* Título y empresa */}
						<div>
							<h4 className={`font-bold text-xl ${themeClasses.text} mb-1`}>
								{selectedJob.title}
							</h4>
							<p className={`${themeClasses.textSecondary} text-lg`}>
								{selectedJob.company}
							</p>
						</div>

						{/* Información clave */}
						<div className="grid grid-cols-1 gap-3">
							<div
								className={`${isDark ? "bg-gray-800" : "bg-gray-50"} p-3 rounded-lg`}
							>
								<span
									className={`text-sm font-medium ${themeClasses.textSecondary} block`}
								>
									💰 Salario
								</span>
								<p className="text-green-600 font-semibold">
									{selectedJob.salary || "No especificado"}
								</p>
							</div>
							<div
								className={`${isDark ? "bg-gray-800" : "bg-gray-50"} p-3 rounded-lg`}
							>
								<span
									className={`text-sm font-medium ${themeClasses.textSecondary} block`}
								>
									📍 Ubicación
								</span>
								<p className={themeClasses.text}>
									{selectedJob.location || "No especificado"}
								</p>
							</div>
							<div
								className={`${isDark ? "bg-gray-800" : "bg-gray-50"} p-3 rounded-lg`}
							>
								<span
									className={`text-sm font-medium ${themeClasses.textSecondary} block`}
								>
									🌐 Fuente
								</span>
								<p className={themeClasses.text}>
									{selectedJob.source || "No especificado"}
								</p>
							</div>
						</div>

						{/* Descripción */}
						{selectedJob.description && (
							<div>
								<span
									className={`text-sm font-medium ${themeClasses.textSecondary} block mb-2`}
								>
									📄 Descripción
								</span>
								<div
									className={`${isDark ? "bg-gray-800" : "bg-gray-50"} p-3 rounded-lg`}
								>
									<p
										className={`${isDark ? "text-gray-300" : "text-gray-700"} text-sm leading-relaxed whitespace-pre-wrap`}
									>
										{selectedJob.description}
									</p>
								</div>
							</div>
						)}
					</div>
				)}

				{activeTab === "ai" && (
					<div className="space-y-4">
						{/* Título y empresa en pestaña IA */}
						<div>
							<h4 className="font-bold text-xl text-gray-900 mb-1">
								{selectedJob.title}
							</h4>
							<p className="text-gray-600 text-lg">{selectedJob.company}</p>
						</div>

						{/* Loading */}
						{aiLoading && (
							<div
								className={`${isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"} rounded-lg p-4 flex items-center gap-3 border`}
							>
								<div
									className={`animate-spin rounded-full h-5 w-5 border-b-2 ${themeClasses.accentBorder}`}
								></div>
								<p className={`${themeClasses.text} text-sm`}>
									🤖 Generando descripción mejorada con IA...
								</p>
							</div>
						)}

						{/* Error */}
						{aiError && !aiLoading && (
							<div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
								❌ {aiError}
							</div>
						)}

						{/* Contenido IA */}
						{aiData?.enhancedDescription && !aiLoading && (
							<div>
								<span
									className={`text-sm font-medium ${themeClasses.accentText} block mb-2`}
								>
									🤖 Descripción mejorada con IA
								</span>
								<div
									className={`${isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"} p-4 rounded-lg border`}
								>
									<p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">
										{aiData.enhancedDescription}
									</p>
								</div>
							</div>
						)}

						{/* Metadatos IA */}
						{aiData?.fechaProcesadoIA && !aiLoading && (
							<div
								className={`text-xs ${themeClasses.textSecondary} p-2 rounded-md flex items-center gap-2 border ${themeClasses.badgeOuter}`}
							>
								<span>📅 Procesado:</span>
								<span
									className={`px-2 py-0.5 rounded ${themeClasses.badgeInner}`}
								>
									{new Date(aiData.fechaProcesadoIA).toLocaleString()}
								</span>
								{aiData.procesadoIA && (
									<span
										className={`${themeClasses.badgeInner} px-2 py-0.5 rounded text-xs font-medium`}
									>
										✅ Completado
									</span>
								)}
							</div>
						)}

						{/* Estado cuando no hay datos y no está cargando */}
						{!aiLoading && !aiError && !aiData && (
							<div
								className={`${isDark ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"} border rounded-lg p-4 text-center`}
							>
								<p className={`${themeClasses.textSecondary} text-sm`}>
									🤖 Selecciona la pestaña "Detalles IA" para generar una
									descripción mejorada
								</p>
							</div>
						)}
					</div>
				)}
			</div>

			{/* Footer con acción */}
			{selectedJob.url && activeTab === "details" && (
				<div className="p-4 border-t border-gray-200 flex-shrink-0">
					<a
						href={selectedJob.url}
						target="_blank"
						rel="noopener noreferrer"
						className={`w-full inline-flex justify-center items-center px-4 py-3 border font-medium rounded-lg transition-colors ${themeClasses.button}`}
					>
						🔗 Ver oferta completa
					</a>
				</div>
			)}
		</div>
	);
};

export default JobsRightPanel;
