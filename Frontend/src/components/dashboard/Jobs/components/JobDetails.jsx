import React from "react";
import { useTheme } from "../../../../hooks/useTheme.jsx";
import { useJobDetails } from "../hooks/useJobDetails.js";

const JobDetails = ({ job, onClose }) => {
	const { isDark, getThemeClasses } = useTheme();
	const themeClasses = getThemeClasses();
	const {
		jobDetails,
		loading,
		error,
		getSourceIcon,
		getSourceColor,
		formatSalary,
		formatDate,
		handleApply,
		handleShare,
	} = useJobDetails(job);

	return (
		<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
			<div
				className={`${themeClasses.container} rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden`}
			>
				{/* Header */}
				<div
					className={`flex justify-between items-center p-6 ${themeClasses.border}`}
				>
					<div className="flex items-center space-x-3">
						<div
							className={`px-3 py-1 rounded-full text-sm font-medium border ${getSourceColor(jobDetails.source)}`}
						>
							{getSourceIcon(jobDetails.source)} {jobDetails.source}
						</div>
						<span className={`text-sm ${themeClasses.textSecondary}`}>
							Publicado {formatDate(jobDetails.publishedDate)}
						</span>
					</div>
					<button
						onClick={onClose}
						className={`${themeClasses.textMuted} hover:${themeClasses.text} text-2xl font-bold`}
					>
						×
					</button>
				</div>

				{/* Content */}
				<div className="overflow-y-auto max-h-[calc(90vh-140px)]">
					<div className="p-6">
						{loading && (
							<div className="flex justify-center items-center py-8">
								<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
								<span className={`ml-2 ${themeClasses.textSecondary}`}>
									Cargando detalles...
								</span>
							</div>
						)}

						{error && (
							<div
								className={`mb-4 p-4 rounded-md ${
									isDark
										? "bg-red-900 border border-red-700 text-red-200"
										: "bg-red-50 border border-red-200 text-red-600"
								}`}
							>
								<p>❌ {error}</p>
							</div>
						)}

						{!loading && (
							<>
								{/* Título y empresa */}
								<div className="mb-6">
									<h1
										className={`text-3xl font-bold mb-2 ${themeClasses.text}`}
									>
										{jobDetails.title}
									</h1>
									<div
										className={`flex items-center space-x-4 text-lg ${themeClasses.textSecondary}`}
									>
										<span className="font-semibold">{jobDetails.company}</span>
										<span>•</span>
										<span className="flex items-center">
											📍 {jobDetails.location}
										</span>
									</div>
								</div>

								{/* Información clave */}
								<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
									<div
										className={`p-4 rounded-lg border ${
											isDark
												? "bg-green-900 border-green-700"
												: "bg-green-50 border-green-200"
										}`}
									>
										<h3
											className={`font-semibold mb-2 ${
												isDark ? "text-green-200" : "text-green-800"
											}`}
										>
											💰 Salario
										</h3>
										<p
											className={`text-lg font-medium ${
												isDark ? "text-green-300" : "text-green-700"
											}`}
										>
											{formatSalary(jobDetails.salary)}
										</p>
									</div>

									<div
										className={`p-4 rounded-lg border ${
											isDark
												? "bg-blue-900 border-blue-700"
												: "bg-blue-50 border-blue-200"
										}`}
									>
										<h3
											className={`font-semibold mb-2 ${
												isDark ? "text-blue-200" : "text-blue-800"
											}`}
										>
											⏰ Tipo
										</h3>
										<p
											className={`text-lg font-medium ${
												isDark ? "text-blue-300" : "text-blue-700"
											}`}
										>
											{jobDetails.jobType || "No especificado"}
										</p>
									</div>

									<div
										className={`p-4 rounded-lg border ${
											isDark
												? "bg-purple-900 border-purple-700"
												: "bg-purple-50 border-purple-200"
										}`}
									>
										<h3
											className={`font-semibold mb-2 ${
												isDark ? "text-purple-200" : "text-purple-800"
											}`}
										>
											📊 Experiencia
										</h3>
										<p
											className={`text-lg font-medium ${
												isDark ? "text-purple-300" : "text-purple-700"
											}`}
										>
											{jobDetails.experience || "No especificado"}
										</p>
									</div>
								</div>

								{/* Descripción */}
								<div className="mb-8">
									<h2
										className={`text-xl font-semibold mb-4 ${themeClasses.text}`}
									>
										📋 Descripción del Trabajo
									</h2>
									<div className="prose max-w-none">
										<div
											className={`${isDark ? "text-gray-300" : "text-gray-700"} leading-relaxed whitespace-pre-line`}
										>
											{jobDetails.fullDescription ||
												jobDetails.description ||
												"No hay descripción disponible."}
										</div>
									</div>
								</div>

								{/* Requisitos */}
								{jobDetails.requirements && (
									<div className="mb-8">
										<h2
											className={`text-xl font-semibold ${themeClasses.text} mb-4`}
										>
											✅ Requisitos
										</h2>
										<div
											className={`${isDark ? "text-gray-300" : "text-gray-700"} leading-relaxed whitespace-pre-line`}
										>
											{jobDetails.requirements}
										</div>
									</div>
								)}

								{/* Habilidades */}
								{jobDetails.skills && jobDetails.skills.length > 0 && (
									<div className="mb-8">
										<h2
											className={`text-xl font-semibold ${themeClasses.text} mb-4`}
										>
											🛠️ Habilidades Requeridas
										</h2>
										<div className="flex flex-wrap gap-2">
											{jobDetails.skills.map((skill, index) => (
												<span
													key={index}
													className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${isDark ? "bg-blue-900 text-blue-200" : "bg-blue-100 text-blue-800"}`}
												>
													{skill}
												</span>
											))}
										</div>
									</div>
								)}

								{/* Beneficios */}
								{jobDetails.benefits && (
									<div className="mb-8">
										<h2
											className={`text-xl font-semibold ${themeClasses.text} mb-4`}
										>
											🎁 Beneficios
										</h2>
										<div
											className={`${isDark ? "text-gray-300" : "text-gray-700"} leading-relaxed whitespace-pre-line`}
										>
											{jobDetails.benefits}
										</div>
									</div>
								)}

								{/* Información adicional */}
								<div
									className={`${isDark ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"} p-4 rounded-lg border`}
								>
									<h3
										className={`font-semibold ${isDark ? "text-gray-200" : "text-gray-800"} mb-3`}
									>
										ℹ️ Información Adicional
									</h3>
									<div
										className={`grid grid-cols-1 md:grid-cols-2 gap-4 text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
									>
										<div>
											<span className="font-medium">Fecha de publicación:</span>
											<br />
											{formatDate(jobDetails.publishedDate)}
										</div>
										<div>
											<span className="font-medium">Fuente:</span>
											<br />
											{jobDetails.source}
										</div>
										{jobDetails.category && (
											<div>
												<span className="font-medium">Categoría:</span>
												<br />
												{jobDetails.category}
											</div>
										)}
										{jobDetails.contractType && (
											<div>
												<span className="font-medium">Tipo de contrato:</span>
												<br />
												{jobDetails.contractType}
											</div>
										)}
									</div>
								</div>
							</>
						)}
					</div>
				</div>

				{/* Footer con botones de acción */}
				<div
					className={`flex justify-between items-center p-6 border-t ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-gray-50"}`}
				>
					<div className="flex space-x-3">
						<button
							onClick={handleShare}
							className={`px-4 py-2 border rounded-md flex items-center gap-2 ${isDark ? "text-gray-300 border-gray-600 hover:bg-gray-700" : "text-gray-600 border-gray-300 hover:bg-gray-100"}`}
						>
							📤 Compartir
						</button>
					</div>

					<div className="flex space-x-3">
						<button
							onClick={onClose}
							className={`px-6 py-2 border rounded-md ${isDark ? "text-gray-300 border-gray-600 hover:bg-gray-700" : "text-gray-600 border-gray-300 hover:bg-gray-100"}`}
						>
							Cerrar
						</button>
						<button
							onClick={handleApply}
							className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2"
						>
							🚀 Aplicar Ahora
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default JobDetails;
