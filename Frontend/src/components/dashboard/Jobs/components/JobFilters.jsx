import React, { useState, useEffect } from "react";
import { useTheme } from "../../../../hooks/useTheme.jsx";

const JobFilters = ({
	filters,
	onApplyFilters,
	onClearFilters,
	loading,
	totalJobs,
}) => {
	const { isDark, getThemeClasses } = useTheme();
	const themeClasses = getThemeClasses();
	const [localFilters, setLocalFilters] = useState({
		location: "",
		company: "",
		salary: "",
		contractType: "",
		modalidad: "",
		minSalary: "",
		maxSalary: "",
	});

	// Sincronizar filtros
	useEffect(() => {
		if (filters) {
			setLocalFilters((prev) => ({ ...prev, ...filters }));
		}
	}, [filters]);

	const handleFilterChange = (field, value) => {
		const newFilters = { ...localFilters, [field]: value };
		setLocalFilters(newFilters);
		onApplyFilters(newFilters);
	};

	const handleClearFilters = () => {
		const clearedFilters = {
			location: "",
			company: "",
			modalidad: "",
			minSalary: "",
			maxSalary: "",
		};
		setLocalFilters(clearedFilters);
		onClearFilters(clearedFilters);
	};

	const hasActiveFilters = Object.entries(localFilters).some(([key, value]) => {
		return typeof value === "string" ? value.trim() !== "" : Boolean(value);
	});

	return (
		<div className={`${themeClasses.container} ${themeClasses.border} p-3`}>
			{/* Filtros */}
			<div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-3">
				{/* Ubicación */}
				<input
					type="text"
					placeholder="📍 Ubicación"
					value={localFilters.location}
					onChange={(e) => handleFilterChange("location", e.target.value)}
					className={`px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
						isDark
							? "bg-gray-800 border-gray-600 text-white placeholder-gray-400"
							: "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
					}`}
				/>

				{/* Empresa */}
				<input
					type="text"
					placeholder="🏢 Empresa"
					value={localFilters.company}
					onChange={(e) => handleFilterChange("company", e.target.value)}
					className={`px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
						isDark
							? "bg-gray-800 border-gray-600 text-white placeholder-gray-400"
							: "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
					}`}
				/>

				{/* Salario (texto) */}
				<input
					type="text"
					placeholder="💰 Salario (texto)"
					value={localFilters.salary}
					onChange={(e) => handleFilterChange("salary", e.target.value)}
					className={`px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
						isDark
							? "bg-gray-800 border-gray-600 text-white placeholder-gray-400"
							: "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
					}`}
				/>

				{/* Tipo de contrato */}
				<select
					value={localFilters.contractType}
					onChange={(e) => handleFilterChange("contractType", e.target.value)}
					className={`px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
						isDark
							? "bg-gray-800 border-gray-600 text-white"
							: "bg-white border-gray-300 text-gray-900"
					}`}
				>
					<option value="">📑 Tipo contrato</option>
					<option value="indefinido">Indefinido</option>
					<option value="temporal">Temporal</option>
					<option value="freelance">Freelance</option>
				</select>

				{/* Modalidad (busca en título) */}
				<select
					value={localFilters.modalidad}
					onChange={(e) => handleFilterChange("modalidad", e.target.value)}
					className={`px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
						isDark
							? "bg-gray-800 border-gray-600 text-white"
							: "bg-white border-gray-300 text-gray-900"
					}`}
				>
					<option value="">🏠 Modalidad</option>
					<option value="remoto">Remoto</option>
					<option value="presencial">Presencial</option>
				</select>
			</div>

			{/* Acciones y contador */}
			<div
				className={`flex items-center justify-between pt-2 border-t ${
					isDark ? "border-gray-700" : "border-gray-100"
				}`}
			>
				<div className="flex items-center gap-2">
					{hasActiveFilters && (
						<button
							onClick={handleClearFilters}
							className={`text-xs transition-colors ${
								isDark
									? "text-gray-400 hover:text-gray-200"
									: "text-gray-500 hover:text-gray-700"
							}`}
						>
							Limpiar filtros
						</button>
					)}
				</div>

				<div className={`text-xs ${themeClasses.textSecondary}`}>
					{loading ? (
						<div className="flex items-center gap-1">
							<div className="animate-spin rounded-full h-2 w-2 border-b-2 border-blue-500"></div>
							<span>Buscando...</span>
						</div>
					) : (
						`${totalJobs || 0} empleos encontrados`
					)}
				</div>
			</div>
		</div>
	);
};

export default JobFilters;
