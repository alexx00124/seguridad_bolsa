import React, { useState, useCallback } from "react";
import { useJobs } from "./hooks/useJobs.js";
import { useTheme } from "../../../hooks/useTheme.jsx";
import ErrorMessage from "./components/ErrorMessage.jsx";
import JobsLeftPanel from "./components/JobsLeftPanel.jsx";
import JobsRightPanel from "./components/JobsRightPanel.jsx";
import JobDetails from "./components/JobDetails.jsx";

export const Jobs = () => {
	const { isDark, getThemeClasses } = useTheme();
	const themeClasses = getThemeClasses();

	const {
		jobs,
		professions,
		loading,
		error,
		filters,
		totalJobs,
		currentPage,
		applyFilters,
		changePage,
		clearFilters,
		loadMoreJobs,
	} = useJobs();

	const [selectedJob, setSelectedJob] = useState(null);
	const [showJobDetails, setShowJobDetails] = useState(false);
	const [loadingMore, setLoadingMore] = useState(false);
	const [notice, setNotice] = useState(null); // ✅ Banner informativo

	// ✅ Handlers simplificados
	const handleViewJobDetails = useCallback((job) => {
		setSelectedJob(job);
	}, []);

	const handleSearch = useCallback(
		(searchTerm) => {
			applyFilters({ search: searchTerm, page: 1 });
		},
		[applyFilters],
	);

	const handleRefresh = useCallback(() => {
		applyFilters({ ...filters });
	}, [applyFilters, filters]);

	const handleApplyFilters = useCallback(
		(newFilters) => {
			applyFilters({ ...newFilters, page: 1 });
		},
		[applyFilters],
	);

	const handleLoadMoreFromSearch = useCallback(
		async (profession) => {
			if (!profession || profession.trim().length === 0) {
				setNotice({
					type: "warning",
					text: "Indica una profesión para buscar más ofertas.",
				});
				return;
			}

			setLoadingMore(true);
			try {
				const result = await loadMoreJobs(profession);

				if (result.success) {
					setNotice({
						type: "success",
						text: result.message || "Se inició la búsqueda de más ofertas.",
					});
				} else {
					setNotice({
						type: "error",
						text: result.message || "No se pudo iniciar la búsqueda.",
					});
				}
			} catch (error) {
				console.error("Error en scraping:", error);
				setNotice({ type: "error", text: "Error al iniciar el scraping." });
			} finally {
				setLoadingMore(false);
			}
		},
		[loadMoreJobs],
	);

	// Auto-ocultar el banner después de unos segundos
	React.useEffect(() => {
		if (!notice) return;
		const t = setTimeout(() => setNotice(null), 5000);
		return () => clearTimeout(t);
	}, [notice]);

	return (
		<div
			className={`h-screen flex flex-col p-4 ${isDark ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"}`}
		>
			{/* Error Message */}
			<ErrorMessage error={error} />
			{/* ✅ Banner informativo no bloqueante */}
			{notice && (
				<div
					className={`mx-4 mt-2 rounded-md p-3 text-sm ${
						notice.type === "success"
							? isDark
								? "bg-green-900 text-green-200 border border-green-700"
								: "bg-green-50 text-green-800 border border-green-200"
							: notice.type === "warning"
								? isDark
									? "bg-yellow-900 text-yellow-200 border border-yellow-700"
									: "bg-yellow-50 text-yellow-800 border border-yellow-200"
								: isDark
									? "bg-red-900 text-red-200 border border-red-700"
									: "bg-red-50 text-red-800 border border-red-200"
					}`}
				>
					{notice.text}
				</div>
			)}

			{/* Contenido principal */}
			<div className="flex-1 flex min-h-0 h-full gap-4">
				<div
					className="w-[35%] overflow-y-auto overflow-x-hidden bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-400"
					style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
				>
					<style jsx>{`
                        div::-webkit-scrollbar {
                            display: none;
                        }
                    `}</style>
					<JobsLeftPanel
						filters={filters}
						professions={professions}
						jobs={jobs}
						loading={loading}
						totalJobs={totalJobs}
						currentPage={currentPage}
						onSearch={handleSearch}
						onApplyFilters={handleApplyFilters}
						onClearFilters={clearFilters}
						onPageChange={changePage}
						onViewDetails={handleViewJobDetails}
						onLoadMore={handleLoadMoreFromSearch}
						loadingMore={loadingMore}
						onRefresh={handleRefresh}
					/>
				</div>
				<div
					className={`w-[65%] rounded-lg shadow-sm border ${
						isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
					}`}
				>
					<div className="sticky top-4 h-[calc(100vh-2rem)]">
						<JobsRightPanel
							selectedJob={selectedJob}
							onCloseDetails={() => setSelectedJob(null)}
						/>
					</div>
				</div>
			</div>
			{/* Modal para móvil */}
			{showJobDetails && selectedJob && (
				<JobDetails
					job={selectedJob}
					onClose={() => setShowJobDetails(false)}
				/>
			)}
		</div>
	);
};

export default Jobs;
