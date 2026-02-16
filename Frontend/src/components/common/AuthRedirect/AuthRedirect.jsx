import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { ROUTES } from "../../../utils/constants";

export const AuthRedirect = ({ children, redirectTo = ROUTES.DASHBOARD }) => {
	const { isAuthenticated, loading } = useAuth();
	const navigate = useNavigate();
	const [checkingDoubleAuth, setCheckingDoubleAuth] = useState(false);

	useEffect(() => {
		const checkAndRedirect = async () => {
			// Si no está cargando y está autenticado
			if (!loading && isAuthenticated) {
				setCheckingDoubleAuth(true);
				try {
					navigate(redirectTo, { replace: true });
				} finally {
					setCheckingDoubleAuth(false);
				}
			}
		};

		checkAndRedirect();
	}, [isAuthenticated, loading, navigate, redirectTo]);

	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
				<span className="ml-3 text-gray-600">Verificando sesión...</span>
			</div>
		);
	}

	// Si está verificando doble autenticación
	if (checkingDoubleAuth) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
				<span className="ml-3 text-gray-600">Verificando autenticación...</span>
			</div>
		);
	}

	if (isAuthenticated) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
				<span className="ml-3 text-gray-600">Redirigiendo...</span>
			</div>
		);
	}

	return children;
};
