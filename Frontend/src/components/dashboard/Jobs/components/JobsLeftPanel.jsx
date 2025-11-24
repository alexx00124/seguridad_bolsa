import React, { useState } from "react";
import { useTheme } from "../../../../hooks/useTheme.jsx";
import SearchBar from "./SearchBar.jsx";
import JobList from "./JobList.jsx";
import JobFilters from "./JobFilters.jsx";

function JobsLeftPanel({
	jobs,
	loading,
	onViewDetails,
	totalJobs,
	currentPage,
	onPageChange,
	filters,
	onSearch,
	onLoadMore,
	loadingMore,
	onRefresh,
	onApplyFilters,
	onClearFilters,
}) {
	const { isDark, getThemeClasses } = useTheme();
	const themeClasses = getThemeClasses();
	const [searchType, setSearchType] = useState({
		query: "",
		isProfession: false,
	});

	// Memoizamos y evitamos sets redundantes para cortar renders innecesarios
	const handleSearchTypeChange = React.useCallback((typeInfo) => {
		setSearchType((prev) =>
			prev.query === typeInfo.query &&
			prev.isProfession === typeInfo.isProfession
				? prev
				: typeInfo,
		);
	}, []);

	return (
		<div className={`w-full h-full flex flex-col`}>
			{/* Barra de búsqueda */}
			<div className="flex-shrink-0">
				<SearchBar
					onSearch={onSearch}
					initialValue={filters.search}
					onSearchTypeChange={handleSearchTypeChange}
				/>
			</div>

			{/* ✅ Filtros restaurados */}
			<div className="flex-shrink-0">
				<JobFilters
					filters={filters}
					onApplyFilters={onApplyFilters}
					onClearFilters={onClearFilters}
					loading={loading}
					totalJobs={totalJobs}
				/>
			</div>

			{/* ✅ Lista de trabajos con scroll y menos padding */}
			<div className={`flex-1 min-h-0`}>
				<div className={`p-3 ${isDark ? "bg-gray-800" : "bg-white"}`}>
					<JobList
						jobs={jobs}
						loading={loading}
						onViewDetails={onViewDetails}
						totalJobs={totalJobs}
						currentPage={currentPage}
						onPageChange={onPageChange}
						itemsPerPage={filters.limit}
						searchQuery={filters.search}
						onLoadMore={onLoadMore}
						loadingMore={loadingMore}
						isProfessionSearch={
							searchType.isProfession && searchType.query === filters.search
						}
						onRefresh={onRefresh}
					/>
				</div>
			</div>
		</div>
	);
}

export default JobsLeftPanel;
