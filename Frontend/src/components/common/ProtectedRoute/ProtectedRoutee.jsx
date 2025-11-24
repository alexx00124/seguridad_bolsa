import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContextt";
import { googleAuthFunctions } from "../../auth/GoogleAuth/googleAuth.functions";
import { ROUTES } from "../../../utils/constants";

export const ProtectedRoute = ({ children }) => {
	const { isAuthenticated, loading, needsPasswordSetup } = useAuth();
	const [doubleAuthStatus, setDoubleAuthStatus] = useState(null);
	const [checkingDoubleAuth, setCheckingDoubleAuth] = useState(false);
	const [hasCheckedDoubleAuth, setHasCheckedDoubleAuth] = useState(false);

	// Verificar estado de doble autenticación solo cuando el usuario está autenticado
	useEffect(() => {
		const run = async () => {
			if (loading) {
				// Aún verificando sesión desde el contexto, no iniciar doble auth
				setCheckingDoubleAuth(false);
				setHasCheckedDoubleAuth(false);
				return;
			}

			if (!isAuthenticated) {
				// Usuario no autenticado: no hay doble auth que verificar
				setCheckingDoubleAuth(false);
				setDoubleAuthStatus(null);
				setHasCheckedDoubleAuth(false);
				return;
			}

			// Si ya verificamos la doble autenticación, no volver a verificar
			if (hasCheckedDoubleAuth) {
				return;
			}

			// Usuario autenticado: verificar doble autenticación UNA SOLA VEZ
			setCheckingDoubleAuth(true);
			try {
				const status = await googleAuthFunctions.checkAuthStatus();
				setDoubleAuthStatus(status);
				setHasCheckedDoubleAuth(true);
			} catch (error) {
				setDoubleAuthStatus({ bothCompleted: false });
				setHasCheckedDoubleAuth(true);
			} finally {
				setCheckingDoubleAuth(false);
			}
		};

		run();
	}, [isAuthenticated, loading, hasCheckedDoubleAuth]);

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

	// 4) Usuario autenticado: si estamos verificando la doble autenticación, mostrar loader
	if (checkingDoubleAuth) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
				<span className="ml-3 text-gray-600">Verificando sesión...</span>
			</div>
		);
	}

	// 5) VALIDACIÓN DE DOBLE AUTENTICACIÓN: si no está completa, regresar a AUTH para completar
	if (doubleAuthStatus && !doubleAuthStatus.bothCompleted) {
		return <Navigate to={ROUTES.AUTH} replace />;
	}
	return children;
};
