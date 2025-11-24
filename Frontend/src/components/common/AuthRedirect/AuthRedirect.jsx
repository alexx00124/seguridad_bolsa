import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { googleAuthFunctions } from "../../auth/GoogleAuth/googleAuth.functions";
import { ROUTES } from "../../../utils/constants";

export const AuthRedirect = ({ children, redirectTo = ROUTES.DASHBOARD }) => {
	const { isAuthenticated, loading } = useAuth();
	const navigate = useNavigate();
	const [checkingDoubleAuth, setCheckingDoubleAuth] = useState(false);
	const [doubleAuthStatus, setDoubleAuthStatus] = useState(null);

	useEffect(() => {
		const checkAndRedirect = async () => {
			// Si no está cargando y está autenticado
			if (!loading && isAuthenticated) {
				// Si vamos a redirigir al dashboard, verificar doble autenticación primero
				if (redirectTo === ROUTES.DASHBOARD) {
					setCheckingDoubleAuth(true);
					try {
						const status = await googleAuthFunctions.checkAuthStatus();
						setDoubleAuthStatus(status);

						// Solo redirigir al dashboard si la doble autenticación está completa
						if (status.bothCompleted) {
							navigate(redirectTo, { replace: true });
						} else {
							// No redirigir, permitir que el usuario complete la doble autenticación
						}
					} catch (error) {
						// En caso de error, no redirigir para evitar bucles
					} finally {
						setCheckingDoubleAuth(false);
					}
				} else {
					// Para otras rutas que no sean dashboard, redirigir normalmente
					navigate(redirectTo, { replace: true });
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

	// Si está autenticado y va al dashboard, pero doble auth no está completa, mostrar el formulario
	if (
		isAuthenticated &&
		redirectTo === ROUTES.DASHBOARD &&
		doubleAuthStatus &&
		!doubleAuthStatus.bothCompleted
	) {
		return children;
	}

	// Si está autenticado y va a otras rutas O doble auth está completa, mostrar loader de redirección
	if (
		isAuthenticated &&
		(redirectTo !== ROUTES.DASHBOARD ||
			(doubleAuthStatus && doubleAuthStatus.bothCompleted))
	) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
				<span className="ml-3 text-gray-600">Redirigiendo...</span>
			</div>
		);
	}

	return children;
};
