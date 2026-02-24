import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContextt.jsx";
import { useTheme } from "../../../hooks/useTheme.jsx";
import {
	DASHBOARD_SECTIONS,
	isDashboardSectionAllowed,
} from "../../../utils/constants.js";
import { Logout } from "../../auth/Logout/Logout.jsx";

const menuItems = [
	{
		name: "Mi Perfil",
		path: "/dashboard/profile",
		section: DASHBOARD_SECTIONS.PROFILE,
		icon: (
			<svg
				aria-hidden="true"
				className="w-5 h-5"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth="2"
					d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
				/>
			</svg>
		),
	},
	{
		name: "Ofertas de Trabajo",
		path: "/dashboard/jobs",
		section: DASHBOARD_SECTIONS.JOBS,
		icon: (
			<svg
				aria-hidden="true"
				className="w-5 h-5"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth="2"
					d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2V6z"
				/>
			</svg>
		),
	},
	{
		name: "Asistente IA",
		path: "/dashboard/ai",
		section: DASHBOARD_SECTIONS.AI,
		icon: (
			<svg
				aria-hidden="true"
				className="w-5 h-5"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth="2"
					d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
				/>
			</svg>
		),
	},
];

export const Sidebar = () => {
	const location = useLocation();
	const { studentSubtype } = useAuth();
	const { toggleTheme, getThemeClasses, isDark, isCollapsed, toggleSidebar } =
		useTheme();

	// Obtener las clases del tema en cada render para que se actualicen dinámicamente
	const themeClasses = getThemeClasses();
	const sidebarControlButtonClass = isDark
		? "bg-gray-800 text-gray-100 hover:bg-gray-700 border-gray-600"
		: "bg-white/15 text-white hover:bg-white/25 border-white/35 backdrop-blur-sm";
	const visibleMenuItems = menuItems.filter((item) =>
		isDashboardSectionAllowed(studentSubtype, item.section),
	);

	return (
		<div
			className={`${isCollapsed ? "w-16" : "w-64"} ${isDark ? "bg-gray-950 border-gray-800" : `${themeClasses.panelHeader} border-transparent`} border-r shadow-sm h-screen sticky top-0 flex flex-col transition-all duration-500 ease-out relative`}
		>
			{/* Botón de toggle - reposicionado en el centro del borde derecho */}
			<button
				type="button"
				onClick={toggleSidebar}
				className={`absolute top-1/2 -right-3 transform -translate-y-1/2 z-10 p-2 rounded-full border transition-colors shadow-lg ${sidebarControlButtonClass}`}
				title={isCollapsed ? "Expandir sidebar" : "Contraer sidebar"}
			>
				<svg
					aria-hidden="true"
					className={`w-4 h-4 transform transition-transform duration-500 ${isCollapsed ? "rotate-180" : ""}`}
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="2"
						d="M15 19l-7-7 7-7"
					/>
				</svg>
			</button>

			{/* Título del panel con animación */}
			<div
				className={`transition-all duration-500 ease-out ${isCollapsed ? "opacity-0 -translate-x-2 h-0 overflow-hidden" : "opacity-100 translate-x-0 p-6"}`}
			>
				<h2
					className={`text-xl font-bold ${themeClasses.panelHeaderText} flex items-center`}
				>
					<svg
						aria-hidden="true"
						className={`w-6 h-6 mr-2 ${themeClasses.accentText}`}
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth="2"
							d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H9m0 0H5m0 0h2M7 8h3m-3 4h3m-3 4h3m6-4h.01M17 16h.01"
						/>
					</svg>
					UDCTalento
				</h2>
			</div>

			{/* Navegación */}
			<nav className="flex-1 p-4">
				<div className="space-y-2">
					{visibleMenuItems.map((item) => {
						const isActive = location.pathname === item.path;
						return (
							<div key={item.name}>
								<Link
									to={item.path}
									className={`flex items-center p-1 rounded-lg transition-colors ${
										isActive
											? themeClasses.active
											: `${themeClasses.panelHeaderText} hover:bg-white/15`
									}`}
									title={isCollapsed ? item.name : undefined}
								>
									<span className={`${isCollapsed ? "mx-auto" : "mr-3"}`}>
										{item.icon}
									</span>
									<span
										className={`text-sm font-medium transition-all duration-500 ease-out ${isCollapsed ? "opacity-0 -translate-x-2 w-0 overflow-hidden" : "opacity-100 translate-x-0"}`}
									>
										{item.name}
									</span>
								</Link>
							</div>
						);
					})}
				</div>
			</nav>

			{/* Sección inferior con botón de tema y logout */}
			<div className="p-4 border-t border-white/20 mt-auto bg-black/10">
				{/* Botón de cambio de tema con texto animado */}
				<div className="mb-3 flex justify-center">
					<button
						type="button"
						onClick={toggleTheme}
						className={`w-full flex items-center justify-center p-2 rounded-lg border transition-colors ${sidebarControlButtonClass}`}
						title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
					>
						{isDark ? (
							<svg
								aria-hidden="true"
								className={`w-5 h-5 ${isCollapsed ? "" : "mr-2"}`}
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth="2"
									d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
								/>
							</svg>
						) : (
							<svg
								aria-hidden="true"
								className={`w-5 h-5 ${isCollapsed ? "" : "mr-2"}`}
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth="2"
									d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
								/>
							</svg>
						)}
						<span
							className={`text-sm font-medium ${themeClasses.panelHeaderText} transition-all duration-500 ease-out ${isCollapsed ? "opacity-0 -translate-x-2 w-0 overflow-hidden" : "opacity-100 translate-x-0"}`}
						>
							{isDark ? "Modo Claro" : "Modo Oscuro"}
						</span>
					</button>
				</div>

				{/* Botón de cerrar sesión */}
				<div
					className={`flex items-center ${isCollapsed ? "justify-center" : "justify-center"}`}
				>
					<Logout isCollapsed={isCollapsed} />
				</div>
			</div>
		</div>
	);
};
