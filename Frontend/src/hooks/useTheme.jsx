import { createContext, useContext, useState, useEffect } from "react";

// Contexto de tema para compartir estado entre toda la app
const ThemeContext = createContext({
	theme: "light",
	toggleTheme: () => {},
	getThemeClasses: () => ({
		container: "bg-white border-gray-200",
		text: "text-gray-800",
		textSecondary: "text-gray-600",
		textMuted: "text-gray-500",
		border: "border-gray-200",
		hover: "hover:bg-gray-100 hover:text-gray-800",
		active: "bg-blue-50 text-blue-600",
		button:
			"bg-white text-gray-800 hover:bg-gray-50 hover:text-gray-900 border-gray-300",
	}),
	isDark: false,
	isCollapsed: false,
	toggleSidebar: () => {},
});

export const ThemeProvider = ({ children }) => {
	// Obtener el tema inicial del localStorage o usar 'light' por defecto
	const getInitialTheme = () => {
		if (typeof window !== "undefined") {
			const savedTheme = localStorage.getItem("sidebar-theme");
			return savedTheme || "light";
		}
		return "light";
	};

	// Obtener el estado inicial del acordeón del localStorage o usar 'false' por defecto
	const getInitialSidebarState = () => {
		if (typeof window !== "undefined") {
			const savedState = localStorage.getItem("sidebar-collapsed");
			return savedState === "true"; // Convertir string a boolean
		}
		return false;
	};

	const [theme, setTheme] = useState(getInitialTheme);
	const [isCollapsed, setIsCollapsed] = useState(getInitialSidebarState);

	// Función para cambiar el tema
	const toggleTheme = () => {
		const newTheme = theme === "light" ? "dark" : "light";
		setTheme(newTheme);
	};

	// Función para cambiar el estado del acordeón
	const toggleSidebar = () => {
		const newState = !isCollapsed;
		setIsCollapsed(newState);
	};

	// Efecto para guardar el tema en localStorage cuando cambie
	useEffect(() => {
		if (typeof window !== "undefined") {
			localStorage.setItem("sidebar-theme", theme);
		}
	}, [theme]);

	// Efecto para guardar el estado del acordeón en localStorage cuando cambie
	useEffect(() => {
		if (typeof window !== "undefined") {
			localStorage.setItem("sidebar-collapsed", isCollapsed.toString());
		}
	}, [isCollapsed]);

	// Función para obtener las clases CSS según el tema
	const getThemeClasses = () => {
		return {
			// Contenedor principal del sidebar
			container:
				theme === "dark"
					? "bg-gray-900 border-gray-700"
					: "bg-white border-gray-200",

			// Texto principal
			text: theme === "dark" ? "text-gray-100" : "text-gray-800",

			// Texto secundario
			textSecondary: theme === "dark" ? "text-gray-300" : "text-gray-600",

			// Texto muted
			textMuted: theme === "dark" ? "text-gray-400" : "text-gray-500",

			// Bordes
			border: theme === "dark" ? "border-gray-700" : "border-gray-200",

			// Hover states
			hover:
				theme === "dark"
					? "hover:bg-gray-800 hover:text-gray-100"
					: "hover:bg-gray-100 hover:text-gray-800",

			// Estados activos
			active:
				theme === "dark"
					? "bg-gray-800 text-blue-400"
					: "bg-blue-50 text-blue-600",

			// Botones
			button:
				theme === "dark"
					? "bg-gray-800 text-gray-100 hover:bg-gray-700 hover:text-white border-gray-600"
					: "bg-white text-gray-800 hover:bg-gray-50 hover:text-gray-900 border-gray-300",
		};
	};

	const value = {
		theme,
		toggleTheme,
		getThemeClasses,
		isDark: theme === "dark",
		isCollapsed,
		toggleSidebar,
	};

	return (
		<ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
	);
};

export const useTheme = () => useContext(ThemeContext);
