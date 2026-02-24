import { Navigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContextt";
import {
	ROUTES,
	getDefaultDashboardRouteBySubtype,
	isDashboardSectionAllowed,
} from "../../../utils/constants";

export const ProtectedRoute = ({
	children,
	allowedSubtypes,
	requiredDashboardSection,
}) => {
	const { isAuthenticated, loading, needsPasswordSetup, studentSubtype } =
		useAuth();

	// 1) Si el contexto todavía carga la sesión
	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
				<span className="ml-3 text-gray-600">Verificando sesión...</span>
			</div>
		);
	}

	// 2) Si no está autenticado, redirigir inmediatamente al login (sin esperar doble auth)
	if (!isAuthenticated) {
		return <Navigate to={ROUTES.AUTH} replace />;
	}

	// 3) Si necesita configurar contraseña, redirigir a setup
	if (needsPasswordSetup) {
		return <Navigate to={ROUTES.SETUP_PASSWORD} replace />;
	}

	if (
		Array.isArray(allowedSubtypes) &&
		allowedSubtypes.length > 0 &&
		!allowedSubtypes.includes(studentSubtype)
	) {
		return (
			<Navigate
				to={getDefaultDashboardRouteBySubtype(studentSubtype)}
				replace
			/>
		);
	}

	if (
		requiredDashboardSection &&
		!isDashboardSectionAllowed(studentSubtype, requiredDashboardSection)
	) {
		return (
			<Navigate
				to={getDefaultDashboardRouteBySubtype(studentSubtype)}
				replace
			/>
		);
	}

	// 4) Usuario autenticado sin doble validación Google
	return children;
};
