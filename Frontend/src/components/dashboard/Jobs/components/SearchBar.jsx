import React, { useState, useEffect, useRef } from "react";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useTheme } from "../../../../hooks/useTheme.jsx";
import { useJobSearch } from "../hooks/useJobSearch.js";

const SearchBar = ({ onSearch, initialValue = "", onSearchTypeChange }) => {
	const { isDark, getThemeClasses } = useTheme();
	const themeClasses = getThemeClasses();
	const [query, setQuery] = useState(initialValue);
	const [showSuggestions, setShowSuggestions] = useState(false);
	const [selectedProfession, setSelectedProfession] = useState(null);
	const searchRef = useRef(null);
	const {
		suggestions,
		searchLoading,
		searchSuggestions,
		clearSuggestions,
		isProfessionForScraping,
	} = useJobSearch();

	// Detectar clics fuera del componente
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (searchRef.current && !searchRef.current.contains(event.target)) {
				setShowSuggestions(false);
				clearSuggestions();
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [clearSuggestions]);

	// Debounce para búsqueda en tiempo real
	useEffect(() => {
		const delayedSearch = setTimeout(() => {
			if (query.trim().length >= 2) {
				searchSuggestions(query);
				setShowSuggestions(true);
			} else {
				setShowSuggestions(false);
				clearSuggestions();
			}
		}, 300);

		return () => clearTimeout(delayedSearch);
	}, [query, searchSuggestions, clearSuggestions]);

	// Sincronizar con valor inicial
	useEffect(() => {
		setQuery(initialValue);
	}, [initialValue]);

	// Notificar al componente padre sobre el tipo de búsqueda
	useEffect(() => {
		if (onSearchTypeChange) {
			onSearchTypeChange({
				query,
				isProfession:
					selectedProfession?.toLowerCase() === query.toLowerCase() ||
					isProfessionForScraping(query),
			});
		}
	}, [query, selectedProfession, isProfessionForScraping]);

	const handleSuggestionSelect = (suggestion) => {
		setQuery(suggestion.text);
		setShowSuggestions(false);
		clearSuggestions();

		// Marcar si es una profesión
		if (suggestion.type === "profession") {
			setSelectedProfession(suggestion.text);
		} else {
			setSelectedProfession(null);
		}

		onSearch(suggestion.text);
	};

	const handleSearch = () => {
		setShowSuggestions(false);
		clearSuggestions();
		// No limpiar selectedProfession aquí para mantener la información
		onSearch(query);
	};

	const handleClearSearch = () => {
		setQuery("");
		setShowSuggestions(false);
		clearSuggestions();
		setSelectedProfession(null); // Limpiar la profesión seleccionada
		onSearch("");
	};

	const handleKeyDown = (e) => {
		if (e.key === "Enter") {
			e.preventDefault();
			if (suggestions.length > 0 && showSuggestions) {
				handleSuggestionSelect(suggestions[0]);
			} else {
				handleSearch();
			}
		}
		if (e.key === "Escape") {
			setShowSuggestions(false);
			clearSuggestions();
		}
	};

	const handleInputFocus = () => {
		if (suggestions.length > 0) {
			setShowSuggestions(true);
		}
	};

	const getSuggestionIcon = (type) => {
		switch (type) {
			case "profession":
				return "👨‍💼"; // Icono para profesiones
			case "job_offer":
				return "💼"; // Icono para ofertas
			default:
				return "🔍";
		}
	};

	const getSuggestionStyle = (type) => {
		switch (type) {
			case "profession":
				return isDark
					? "px-4 py-3 hover:bg-blue-900 cursor-pointer border-b border-gray-700 last:border-b-0 bg-blue-900/20"
					: "px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-50 last:border-b-0 bg-blue-25";
			case "job_offer":
				return isDark
					? "px-4 py-3 hover:bg-gray-700 cursor-pointer border-b border-gray-700 last:border-b-0"
					: "px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-50 last:border-b-0";
			default:
				return isDark
					? "px-4 py-3 hover:bg-gray-700 cursor-pointer border-b border-gray-700 last:border-b-0"
					: "px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-50 last:border-b-0";
		}
	};

	return (
		<div className={`${themeClasses.container} ${themeClasses.border} p-4`}>
			<div className="relative" ref={searchRef}>
				<div className="relative flex items-center">
					<input
						type="text"
						className={`w-full pl-4 pr-20 py-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-base ${
							isDark
								? "bg-gray-800 border-gray-600 text-gray-100 placeholder-gray-400"
								: "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
						}`}
						placeholder="¿Qué trabajo estás buscando?"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						onKeyDown={handleKeyDown}
						onFocus={handleInputFocus}
					/>
					<div className="absolute right-3 flex items-center gap-2">
						{searchLoading && (
							<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
						)}
						{query && (
							<button
								onClick={handleClearSearch}
								className={`${themeClasses.textMuted} ${themeClasses.hover} transition-colors`}
								title="Limpiar búsqueda"
							>
								<XMarkIcon className="w-4 h-4" />
							</button>
						)}
						<button
							className={`${themeClasses.textSecondary} hover:text-blue-600 transition-colors`}
							title="Buscar"
							onClick={handleSearch}
						>
							<MagnifyingGlassIcon className="w-4 h-4" />
						</button>
					</div>
				</div>

				{/* Suggestions dropdown */}
				{showSuggestions && suggestions.length > 0 && (
					<div
						className={`absolute w-full mt-1 ${themeClasses.container} border rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto`}
					>
						{/* Leyenda */}
						<div
							className={`px-4 py-2 ${isDark ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"} border-b text-xs ${themeClasses.textSecondary} flex items-center justify-between`}
						>
							<span>Sugerencias:</span>
							<div className="flex items-center gap-4">
								<span className="flex items-center gap-1">
									<span>👨‍💼</span>
									<span>Profesiones</span>
								</span>
								<span className="flex items-center gap-1">
									<span>💼</span>
									<span>Ofertas</span>
								</span>
							</div>
						</div>

						{suggestions.map((suggestion, index) => (
							<div
								key={index}
								className={getSuggestionStyle(suggestion.type)}
								onClick={() => handleSuggestionSelect(suggestion)}
							>
								<div className="flex items-center gap-2">
									<span className="text-lg">
										{getSuggestionIcon(suggestion.type)}
									</span>
									<span className={`text-sm flex-1 ${themeClasses.text}`}>
										{suggestion.text}
									</span>
									{suggestion.type === "profession" && (
										<span
											className={`text-xs px-2 py-1 rounded-full ${
												isDark
													? "bg-blue-900 text-blue-200"
													: "bg-blue-100 text-blue-700"
											}`}
										>
											Scraping disponible
										</span>
									)}
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
};

export default SearchBar;
