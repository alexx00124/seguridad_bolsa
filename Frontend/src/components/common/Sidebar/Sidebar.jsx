import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../../../hooks/useTheme.jsx";
import { Logout } from "../../auth/Logout/Logout.jsx";

const menuItems = [
	{
		name: "Mi Perfil",
		path: "/dashboard/profile",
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
	const { toggleTheme, getThemeClasses, isDark, isCollapsed, toggleSidebar } =
		useTheme();

	// Obtener las clases del tema en cada render para que se actualicen dinámicamente
	const themeClasses = getThemeClasses();
	const sidebarShellClass = isDark
		? "bg-gray-950 border-gray-800"
		: "bg-blue-950 border-blue-900";
	const sidebarToggleClass = isDark
		? themeClasses.button
		: "bg-white text-blue-950 hover:bg-slate-100 border border-blue-200";
	const sidebarTitleClass = isDark ? themeClasses.text : "text-white";
	const sidebarLogoClass = isDark ? "text-blue-500" : "text-yellow-300";
	const inactiveItemClass = isDark
		? `${themeClasses.textSecondary} ${themeClasses.hover}`
		: "text-blue-100 hover:bg-blue-900 hover:text-white";
	const activeItemClass = isDark
		? themeClasses.active
		: "bg-yellow-400 text-blue-950 font-semibold";
	const sidebarDividerClass = isDark ? themeClasses.border : "border-blue-900";
	const sidebarThemeButtonClass = isDark
		? themeClasses.button
		: "bg-yellow-400 text-blue-950 hover:bg-yellow-300 border border-yellow-300";
	const sidebarLogoutButtonClass = isDark
		? "bg-red-600 text-red-50 hover:bg-red-500 border border-red-500"
		: "bg-red-500 text-white hover:bg-red-600 border border-red-400";

	return (
		<div
			className={`${isCollapsed ? "w-16" : "w-64"} ${sidebarShellClass} border-r shadow-sm h-screen sticky top-0 flex flex-col transition-all duration-300 ease-in-out relative`}
		>
			{/* Botón de toggle - reposicionado en el centro del borde derecho */}
			<button
				type="button"
				onClick={toggleSidebar}
				className={`absolute top-1/2 -right-3 transform -translate-y-1/2 z-10 p-2 rounded-full transition-colors shadow-lg ${sidebarToggleClass}`}
				title={isCollapsed ? "Expandir sidebar" : "Contraer sidebar"}
			>
				<svg
					aria-hidden="true"
					className={`w-4 h-4 transform transition-transform duration-300 ${isCollapsed ? "rotate-180" : ""}`}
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
				className={`${sidebarDividerClass} transition-all duration-300 ${isCollapsed ? "opacity-0 -translate-x-2 h-0 overflow-hidden" : "opacity-100 translate-x-0 p-6"}`}
			>
				<h2
					className={`text-xl font-bold ${sidebarTitleClass} flex items-center`}
				>
					<svg
						aria-hidden="true"
						className={`w-6 h-6 mr-2 ${sidebarLogoClass}`}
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
					{menuItems.map((item) => {
						const isActive = location.pathname === item.path;
						return (
							<div key={item.name}>
								<Link
									to={item.path}
									className={`flex items-center p-1 rounded-lg transition-colors ${
										isActive ? activeItemClass : inactiveItemClass
									}`}
									title={isCollapsed ? item.name : undefined}
								>
									<span className={`${isCollapsed ? "mx-auto" : "mr-3"}`}>
										{item.icon}
									</span>
									<span
										className={`text-sm font-medium transition-all duration-300 ${isCollapsed ? "opacity-0 -translate-x-2 w-0 overflow-hidden" : "opacity-100 translate-x-0"}`}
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
			<div className={`p-4 border-t ${sidebarDividerClass} mt-auto`}>
				{/* Botón de cambio de tema con texto animado */}
				<div className="mb-3 flex justify-center">
					<button
						type="button"
						onClick={toggleTheme}
						className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors ${sidebarThemeButtonClass}`}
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
							className={`text-sm font-medium ${themeClasses.text} transition-all duration-300 ${isCollapsed ? "opacity-0 -translate-x-2 w-0 overflow-hidden" : "opacity-100 translate-x-0"}`}
						>
							{isDark ? "Modo Claro" : "Modo Oscuro"}
						</span>
					</button>
				</div>

				{/* Botón de cerrar sesión */}
				<div
					className={`flex items-center ${isCollapsed ? "justify-center" : "justify-center"}`}
				>
					<Logout
						isCollapsed={isCollapsed}
						buttonClassName={sidebarLogoutButtonClass}
					/>
				</div>
			</div>
		</div>
	);
};
