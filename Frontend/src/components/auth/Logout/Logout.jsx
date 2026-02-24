import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContextt.jsx";
import { AUTH_LOGOUT_REASONS, ROUTES } from "../../../utils/constants.js";
import { useTheme } from "../../../hooks/useTheme.jsx";

export const Logout = ({ isCollapsed = false }) => {
	const [loading, setLoading] = useState(false);
	const { logout, user } = useAuth();
	const navigate = useNavigate();
	const { getThemeClasses } = useTheme();
	const themeClasses = getThemeClasses();

	const handleLogout = async () => {
		setLoading(true);
		try {
			await logout();
			// Limpiar caches de sesión específicas de recursos del perfil
			const userId = user?.data?.id || user?.id || null;
			if (userId) {
				const keys = [
					`bolsa_empleo_profile_${userId}`,
					`bolsa_empleo_profile_image_${userId}`,
					`bolsa_empleo_curriculum_${userId}`,
				];
				try {
					keys.forEach((k) => {
						sessionStorage.removeItem(k);
					});
				} catch {}
			} else {
				// Si no hay ID, limpiar por seguridad posibles claves conocidas
				try {
					[
						"bolsa_empleo_profile_",
						"bolsa_empleo_profile_image_",
						"bolsa_empleo_curriculum_",
					].forEach((prefix) => {
						Object.keys(sessionStorage).forEach((k) => {
							if (k.startsWith(prefix)) sessionStorage.removeItem(k);
						});
					});
				} catch {}
			}
			navigate(ROUTES.AUTH, {
				state: { reason: AUTH_LOGOUT_REASONS.MANUAL },
			});
		} catch {
		} finally {
			setLoading(false);
		}
	};

	return (
		<button
			type="button"
			onClick={handleLogout}
			disabled={loading}
			className={`${isCollapsed ? "p-2" : "w-full flex items-center justify-center p-3"} rounded-lg border transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${themeClasses.buttonDanger}`}
			title={isCollapsed ? "Cerrar Sesión" : undefined}
		>
			<svg
				aria-hidden="true"
				className={`w-5 h-5 ${isCollapsed ? "" : "mr-2"} ${loading ? "animate-spin" : ""}`}
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				{loading ? (
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="2"
						d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
					/>
				) : (
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="2"
						d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
					/>
				)}
			</svg>
			{!isCollapsed && (
				<span className="text-sm font-medium">
					{loading ? "Cerrando..." : "Cerrar Sesión"}
				</span>
			)}
		</button>
	);
};
