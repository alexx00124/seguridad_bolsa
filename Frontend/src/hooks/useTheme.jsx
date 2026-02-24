import { createContext, useContext, useState, useEffect } from "react";

// Contexto de tema para compartir estado entre toda la app
const ThemeContext = createContext({
	theme: "light",
	toggleTheme: () => {},
	accentProfile: "activo",
	setAccentProfile: () => {},
	getThemeClasses: () => ({
		container: "bg-white border-gray-200",
		splitLeftColor: "#072f63",
		splitRightColor: "#f8fafc",
		text: "text-gray-800",
		textSecondary: "text-gray-600",
		textMuted: "text-gray-500",
		border: "border-gray-200",
		hover: "hover:bg-gray-100 hover:text-gray-800",
		active: "bg-blue-50 text-blue-600",
		button:
			"bg-white text-gray-800 hover:bg-gray-50 hover:text-gray-900 border-gray-300",
		buttonSecondary:
			"bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-900 border-gray-300",
		buttonDanger:
			"bg-red-600 text-white hover:bg-red-700 hover:text-white border-red-600",
		highlightButton:
			"bg-amber-400 text-slate-900 hover:bg-amber-300 hover:text-slate-900 border-amber-400",
		panelHeader: "bg-blue-700",
		panelHeaderText: "text-white",
		badgeOuter: "bg-white border-blue-700",
		badgeInner: "bg-blue-700 text-white",
		accentText: "text-blue-600",
		focusRing: "focus:ring-blue-500",
		accentBorder: "border-blue-600",
	}),
	isDark: false,
	isCollapsed: false,
	toggleSidebar: () => {},
});

const ACCENT_BY_PROFILE = {
	activo: {
		splitLeftColor: "#072f63",
		splitRightColor: "#f8fafc",
		splitLeftColorDark: "#06264f",
		splitRightColorDark: "#0b1220",
		accentText: "text-[#0a3d7a]",
		activeLight: "bg-amber-300 text-slate-900",
		activeDark: "bg-amber-400 text-slate-900",
		buttonLight:
			"bg-[#0a3d7a] text-white hover:bg-[#08325f] hover:text-white border-[#0a3d7a]",
		buttonDark:
			"bg-[#0d4f9e] text-white hover:bg-[#0a3d7a] hover:text-white border-[#0d4f9e]",
		highlightButton:
			"bg-amber-400 text-slate-900 hover:bg-amber-300 hover:text-slate-900 border-amber-400",
		panelHeader: "bg-[#0a3d7a]",
		panelHeaderText: "text-white",
		badgeOuter: "bg-white border-[#0a3d7a]",
		badgeInner: "bg-[#0a3d7a] text-white",
		focusRing: "focus:ring-[#0a3d7a]",
		accentBorder: "border-[#0a3d7a]",
	},
	egresado: {
		splitLeftColor: "#0a5a11",
		splitRightColor: "#f8fafc",
		splitLeftColorDark: "#08460d",
		splitRightColorDark: "#0b1220",
		accentText: "text-[#0a5a11]",
		activeLight: "bg-[#d7f0da] text-[#0a5a11]",
		activeDark: "bg-[#0f6b18] text-[#e7f9e8]",
		buttonLight:
			"bg-[#0a5a11] text-white hover:bg-[#08460d] hover:text-white border-[#0a5a11]",
		buttonDark:
			"bg-[#0f6b18] text-[#e7f9e8] hover:bg-[#0a5a11] hover:text-white border-[#0f6b18]",
		highlightButton:
			"bg-[#c8e6cb] text-[#073d0c] hover:bg-[#b5dbb9] hover:text-[#052e09] border-[#8fcb95]",
		panelHeader: "bg-[#0a5a11]",
		panelHeaderText: "text-white",
		badgeOuter: "bg-white border-[#0a5a11]",
		badgeInner: "bg-[#0a5a11] text-white",
		focusRing: "focus:ring-[#0a5a11]",
		accentBorder: "border-[#0a5a11]",
	},
	funcionario: {
		splitLeftColor: "#4c1d95",
		splitRightColor: "#f8fafc",
		splitLeftColorDark: "#3b166f",
		splitRightColorDark: "#0b1220",
		accentText: "text-violet-900",
		activeLight: "bg-violet-50 text-violet-800",
		activeDark: "bg-violet-950 text-violet-300",
		buttonLight:
			"bg-violet-900 text-white hover:bg-violet-800 hover:text-white border-violet-900",
		buttonDark:
			"bg-violet-800 text-white hover:bg-violet-700 hover:text-white border-violet-700",
		highlightButton:
			"bg-violet-200 text-violet-950 hover:bg-violet-300 hover:text-violet-950 border-violet-300",
		panelHeader: "bg-violet-900",
		panelHeaderText: "text-white",
		badgeOuter: "bg-white border-violet-900",
		badgeInner: "bg-violet-900 text-white",
		focusRing: "focus:ring-violet-700",
		accentBorder: "border-violet-800",
	},
};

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
	const [accentProfile, setAccentProfile] = useState("activo");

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
		const accent = ACCENT_BY_PROFILE[accentProfile] || ACCENT_BY_PROFILE.activo;

		return {
			// Contenedor principal del sidebar
			container:
				theme === "dark"
					? "bg-gray-900 border-gray-700"
					: "bg-white border-gray-200",

			splitLeftColor:
				theme === "dark"
					? accent.splitLeftColorDark || accent.splitLeftColor
					: accent.splitLeftColor,
			splitRightColor:
				theme === "dark"
					? accent.splitRightColorDark || accent.splitRightColor
					: accent.splitRightColor,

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
			active: theme === "dark" ? accent.activeDark : accent.activeLight,

			// Botones
			button: theme === "dark" ? accent.buttonDark : accent.buttonLight,

			buttonSecondary:
				theme === "dark"
					? "bg-gray-800 text-gray-100 hover:bg-gray-700 hover:text-white border-gray-600"
					: "bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-900 border-gray-300",

			buttonDanger:
				theme === "dark"
					? "bg-red-700 text-white hover:bg-red-600 hover:text-white border-red-600"
					: "bg-red-600 text-white hover:bg-red-700 hover:text-white border-red-600",

			highlightButton:
				theme === "dark"
					? accent.highlightButton || accent.buttonDark
					: accent.highlightButton || accent.buttonLight,

			panelHeader: accent.panelHeader,
			panelHeaderText: accent.panelHeaderText,
			badgeOuter: accent.badgeOuter,
			badgeInner: accent.badgeInner,

			accentText: accent.accentText,
			focusRing: accent.focusRing,
			accentBorder: accent.accentBorder,
		};
	};

	const value = {
		theme,
		toggleTheme,
		accentProfile,
		setAccentProfile,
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
