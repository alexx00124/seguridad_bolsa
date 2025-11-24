import React from "react";
import { useTheme } from "../../../../hooks/useTheme.jsx";

const JobCard = React.memo(
	({ job, onViewDetails, isSelected }) => {
		const { isDark, getThemeClasses } = useTheme();
		const themeClasses = getThemeClasses();

		const getSourceIcon = (source) => {
			switch (source?.toLowerCase()) {
				case "computrabajo":
					return "💻";
				case "elempleo":
					return "🏢";
				case "colombiatrabajos":
					return "🇨🇴";
				default:
					return "💼";
			}
		};

		const getDisplaySalary = (salary) => {
			if (salary === null || salary === undefined) return "No especificado";
			const str = String(salary).trim();
			return str.length ? str : "No especificado";
		};

		return (
			// ✅ Diseño más compacto: reducir padding y altura
			<div
				className={`${themeClasses.container} border rounded-lg p-3 cursor-pointer transition-all duration-200 hover:shadow-md ${
					isSelected ? "border-blue-500 shadow-md" : themeClasses.border
				}`}
				onClick={onViewDetails}
			>
				<div className="flex justify-between items-start">
					<div className="flex-1 min-w-0">
						{/* ✅ Título más compacto */}
						<h3
							className={`font-semibold ${themeClasses.text} truncate text-sm mb-1`}
						>
							{job.title}
						</h3>
						{/* ✅ Empresa más pequeña */}
						<p
							className={`${themeClasses.textSecondary} text-xs truncate mb-2`}
						>
							{job.company}
						</p>

						{/* ✅ Badges más compactos */}
						<div className="flex flex-wrap gap-1 mb-1">
							<span
								className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs ${isDark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-700"}`}
							>
								📍 {job.location}
							</span>
							<span
								className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs ${isDark ? "bg-blue-900 text-blue-300" : "bg-blue-100 text-blue-700"}`}
							>
								{getSourceIcon(job.source)} {job.source}
							</span>
						</div>

						{/* ✅ Descripción más corta y compacta */}
						{job.description && (
							<p
								className={`${themeClasses.textSecondary} text-xs line-clamp-1`}
							>
								{job.description.substring(0, 80)}...
							</p>
						)}
					</div>

					{/* ✅ Salario compacto a la derecha */}
					<div className="text-right ml-3 flex-shrink-0">
						<div className="text-green-600 font-semibold text-xs">
							{getDisplaySalary(job.salary)}
						</div>
					</div>
				</div>
			</div>
		);
	},
	(prev, next) => {
		// re-render solo si cambia la selección o el objeto job
		return prev.isSelected === next.isSelected && prev.job === next.job;
	},
);

const JobList = ({
	jobs,
	loading,
	onViewDetails,
	totalJobs,
	currentPage,
	onPageChange,
	itemsPerPage = 15,
	searchQuery,
	onLoadMore,
	loadingMore,
	isProfessionSearch,
	onRefresh,
}) => {
	const { isDark, getThemeClasses } = useTheme();
	const themeClasses = getThemeClasses();
	const [selectedJobKey, setSelectedJobKey] = React.useState(null);

	const getJobKey = React.useCallback((job, index) => {
		return (
			job?.id ??
			job?._id ??
			job?.url ??
			`${job?.title || ""}|${job?.company || ""}|${job?.location || ""}|${job?.source || ""}|${index}`
		);
	}, []);

	const handleViewDetails = (job, itemKey) => {
		setSelectedJobKey(itemKey);
		onViewDetails(job);
	};

	if (loading) {
		return (
			// ✅ Skeleton más compacto
			<div className="space-y-2">
				{[...Array(10)].map((_, index) => (
					<div
						key={index}
						className={`${themeClasses.container} ${themeClasses.border} rounded-lg p-3 animate-pulse`}
					>
						<div className="flex justify-between items-start">
							<div className="flex-1">
								<div
									className={`h-3 ${isDark ? "bg-gray-700" : "bg-gray-200"} rounded mb-1 w-3/4`}
								></div>
								<div
									className={`h-2 ${isDark ? "bg-gray-700" : "bg-gray-200"} rounded mb-2 w-1/2`}
								></div>
								<div className="flex gap-1 mb-1">
									<div
										className={`h-4 ${isDark ? "bg-gray-700" : "bg-gray-200"} rounded w-12`}
									></div>
									<div
										className={`h-4 ${isDark ? "bg-gray-700" : "bg-gray-200"} rounded w-16`}
									></div>
								</div>
								<div
									className={`h-2 ${isDark ? "bg-gray-700" : "bg-gray-200"} rounded w-full`}
								></div>
							</div>
							<div
								className={`h-3 ${isDark ? "bg-gray-700" : "bg-gray-200"} rounded w-16`}
							></div>
						</div>
					</div>
				))}
			</div>
		);
	}

	if (!jobs || jobs.length === 0) {
		return (
			<div
				className={`${themeClasses.container} ${themeClasses.border} rounded-lg p-6 text-center`}
			>
				<div className="text-3xl mb-2">🔍</div>
				<h3 className={`text-base font-medium ${themeClasses.text} mb-1`}>
					No se encontraron trabajos
				</h3>
				<p className={`${themeClasses.textSecondary} text-sm`}>
					Intenta ajustar tus filtros de búsqueda o inicia un nuevo scraping.
				</p>
			</div>
		);
	}

	const totalPages = Math.ceil(totalJobs / itemsPerPage);
	const isLastPage = currentPage === totalPages;
	const hasSearchQuery = searchQuery && searchQuery.trim().length > 0;

	// ✅ Calcular el rango mostrado en la página actual
	const startIndex = totalJobs === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
	const endIndex = Math.min(currentPage * itemsPerPage, totalJobs);

	// Lógica simple: solo mostrar si es una profesión válida según el sistema
	const canShowLoadMore =
		isLastPage && hasSearchQuery && totalJobs > 0 && isProfessionSearch;

	return (
		<div className="space-y-3">
			{/* ✅ Header más compacto */}
			{totalJobs > 0 && (
				<div
					className={`flex justify-between items-center ${themeClasses.container} p-2 rounded-lg ${themeClasses.border} text-xs`}
				>
					<div className={themeClasses.textSecondary}>
						Mostrando {startIndex}-{endIndex} de {totalJobs} ofertas
						{searchQuery && (
							<span className="font-medium"> para "{searchQuery}"</span>
						)}
					</div>
					<button
						onClick={onRefresh}
						disabled={loading}
						className={`px-2 py-1 text-xs rounded flex items-center gap-1 disabled:opacity-50 ${isDark ? "bg-blue-900 text-blue-200 hover:bg-blue-800" : "bg-blue-100 text-blue-700 hover:bg-blue-200"}`}
					>
						{loading ? (
							<>
								<div
									className={`animate-spin rounded-full h-2 w-2 border-b ${isDark ? "border-blue-200" : "border-blue-700"}`}
								></div>
								<span>Actualizando...</span>
							</>
						) : (
							<>
								<span>🔄</span>
								<span>Actualizar</span>
							</>
						)}
					</button>
				</div>
			)}

			{/* ✅ Lista de trabajos más compacta */}
			<div className="space-y-2">
				{jobs.map((job, index) => {
					const itemKey = getJobKey(job, index);
					return (
						<JobCard
							key={itemKey}
							job={job}
							onViewDetails={() => handleViewDetails(job, itemKey)}
							isSelected={selectedJobKey === itemKey}
						/>
					);
				})}
			</div>

			{/* ✅ Paginación más compacta */}
			{totalPages > 1 && (
				<div className="flex justify-center items-center space-x-1 pt-3">
					<button
						onClick={() => onPageChange(1)}
						disabled={currentPage === 1}
						className={`px-2 py-1 text-xs rounded disabled:opacity-50 ${isDark ? "text-gray-300 bg-gray-800 border border-gray-600 hover:bg-gray-700" : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"}`}
					>
						««
					</button>
					<button
						onClick={() => onPageChange(currentPage - 1)}
						disabled={currentPage === 1}
						className={`px-2 py-1 text-xs rounded disabled:opacity-50 ${isDark ? "text-gray-300 bg-gray-800 border border-gray-600 hover:bg-gray-700" : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"}`}
					>
						‹
					</button>

					<div className="flex flex-wrap items-center gap-1">
						{Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
							let pageNum;
							if (totalPages <= 10) {
								pageNum = i + 1;
							} else {
								// Mostrar solo páginas relevantes si hay muchas
								if (currentPage <= 6) {
									pageNum = i + 1;
								} else if (currentPage >= totalPages - 5) {
									pageNum = totalPages - 9 + i;
								} else {
									pageNum = currentPage - 5 + i;
								}
							}

							return (
								<button
									key={pageNum}
									onClick={() => onPageChange(pageNum)}
									className={`px-2 py-1 text-xs border rounded ${
										currentPage === pageNum
											? "bg-blue-600 text-white border-blue-600"
											: isDark
												? "text-gray-300 bg-gray-800 border-gray-600 hover:bg-gray-700"
												: "text-gray-500 bg-white border-gray-300 hover:bg-gray-50"
									}`}
								>
									{pageNum}
								</button>
							);
						})}
					</div>

					<button
						onClick={() => onPageChange(currentPage + 1)}
						disabled={currentPage === totalPages}
						className={`px-2 py-1 text-xs rounded disabled:opacity-50 ${isDark ? "text-gray-300 bg-gray-800 border border-gray-600 hover:bg-gray-700" : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"}`}
					>
						›
					</button>
					<button
						onClick={() => onPageChange(totalPages)}
						disabled={currentPage === totalPages}
						className={`px-2 py-1 text-xs rounded disabled:opacity-50 ${isDark ? "text-gray-300 bg-gray-800 border border-gray-600 hover:bg-gray-700" : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"}`}
					>
						»»
					</button>
				</div>
			)}

			{/* Botón Ver más (última página de una profesión) */}
			{canShowLoadMore && (
				<div className="flex flex-col items-center pt-4 space-y-2">
					<div className="text-center text-sm text-gray-600 mb-2">
						<p>
							Has visto todas las ofertas disponibles de{" "}
							<strong>"{searchQuery}"</strong>
						</p>
						<p className="text-xs text-gray-500">
							¿Quieres buscar más ofertas en internet?
						</p>
					</div>
					<button
						onClick={() => onLoadMore(searchQuery)}
						disabled={loadingMore}
						className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2 text-sm"
					>
						{loadingMore ? (
							<>
								<div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
								<span>Buscando más ofertas...</span>
							</>
						) : (
							<>
								<span>🔍</span>
								<span>Buscar más ofertas de "{searchQuery}"</span>
							</>
						)}
					</button>
				</div>
			)}

			{/* Mensaje cuando no se puede hacer scraping */}
			{isLastPage && hasSearchQuery && totalJobs > 0 && !isProfessionSearch && (
				<div className="flex justify-center pt-4">
					<div className="text-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
						<p className="text-sm text-yellow-800 mb-1">
							<span className="font-medium">💼 "{searchQuery}"</span> parece ser
							una oferta específica
						</p>
						<p className="text-xs text-yellow-600">
							Para buscar más ofertas, intenta con el nombre de una profesión
							(ej: "Desarrollador", "Ingeniero", "Diseñador")
						</p>
					</div>
				</div>
			)}
		</div>
	);
};

export default JobList;
