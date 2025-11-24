import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContextt";
import { googleAuthFunctions } from "./googleAuth.functions";

export const GoogleAuth = () => {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [currentStep, setCurrentStep] = useState("initial");
	const [authStatus, setAuthStatus] = useState({
		googleAuth: false,
		googleDrive: false,
		bothCompleted: false,
	});
	const initializedRef = useRef(false);
	const { login } = useAuth();
	const navigate = useNavigate();

	// Inicializar Google una sola vez
	useEffect(() => {
		if (initializedRef.current) return;
		initializedRef.current = true;

		(async () => {
			try {
				await googleAuthFunctions.initializeGoogleAuth();
				// NO verificar estado automáticamente - solo después de autenticación
			} catch (err) {
				setError("Error al cargar Google Auth");
			}
		})();
	}, []);

	// Efecto para manejar redirección automática cuando ambas autenticaciones estén completas
	useEffect(() => {
		if (authStatus.bothCompleted) {
			setCurrentStep("completed");
		}
	}, [authStatus.bothCompleted]);

	// Iniciar el flujo secuencial completo
	const startSequentialAuth = async () => {
		setLoading(true);
		setError("");
		setCurrentStep("google-oauth");

		try {
			// Paso 1: Google OAuth
			const googleResponse = await googleAuthFunctions.signInWithGoogle();

			if (!googleResponse.credential) {
				throw new Error("No se recibió credencial de Google");
			}

			// Enviar credencial al backend
			await login(googleResponse.credential);

			// Verificar estado después del login
			const statusAfterOAuth = await googleAuthFunctions.checkAuthStatus();
			setAuthStatus(statusAfterOAuth);

			if (!statusAfterOAuth.googleAuth) {
				throw new Error("Error en la autenticación con Google");
			}

			// Verificar si ya tiene Google Drive autenticado
			if (statusAfterOAuth.googleDrive) {
				// Ya tiene ambas autenticaciones, ir al dashboard
				setCurrentStep("completed");
				navigate("/dashboard");
				return;
			}

			// Si no tiene Google Drive, mostrar modal para autenticarlo
			setCurrentStep("google-drive");

			await googleAuthFunctions.startGoogleDriveAuthAndWait();

			// Verificar estado final
			const finalStatus = await googleAuthFunctions.checkAuthStatus();
			setAuthStatus(finalStatus);

			if (finalStatus.bothCompleted) {
				setCurrentStep("completed");
				navigate("/dashboard");
			} else {
				throw new Error("No se pudo completar la vinculación con Google Drive");
			}
		} catch (error) {
			setCurrentStep("initial");

			// Manejo de errores específicos del backend
			if (error.response?.data?.code === "GOOGLE_ACCOUNT_MISMATCH") {
				const errorData = error.response.data;
				setError(
					`${errorData.message}\n\nCorreo esperado: ${errorData.details.expectedEmail}\nCorreo proporcionado: ${errorData.details.providedEmail}\n\n${errorData.action}`,
				);
			} else if (error.response?.status === 403) {
				const errorData = error.response?.data;
				if (errorData?.code === "GOOGLE_DRIVE_AUTH_REQUIRED") {
					setError("Se requiere autorización de Google Drive para continuar.");
				} else {
					setError("Acceso denegado. Verifica tus permisos.");
				}
			} else {
				setError(
					error.message ||
						"Error durante la autenticación. Inténtalo de nuevo.",
				);
			}
		} finally {
			setLoading(false);
		}
	};

	// Verificar el estado de autenticación actual
	const checkCurrentAuthStatus = async () => {
		try {
			const status = await googleAuthFunctions.checkAuthStatus();

			setAuthStatus({
				googleAuth: status.googleAuth,
				googleDrive: status.googleDrive,
				bothCompleted: status.bothCompleted,
			});
		} catch (err) {
			setError("Error al verificar el estado de autenticación");
		}
	};

	// Función para obtener el texto del botón según el estado actual
	const getButtonText = () => {
		switch (currentStep) {
			case "google-oauth":
				return "Autenticando con Google...";
			case "google-drive":
				return "Vinculando Google Drive...";
			case "completed":
				return "¡Autenticación completa!";
			default:
				return "Iniciar sesión con Google";
		}
	};

	// Función para obtener el mensaje de estado
	const getStatusMessage = () => {
		switch (currentStep) {
			case "completed":
				return "Redirigiendo al dashboard...";
			default:
				return "";
		}
	};

	return (
		<div className="w-full space-y-4">
			{/* Mensaje de estado */}
			<div className="text-center">
				<p className="text-sm text-gray-600 mb-4">{getStatusMessage()}</p>
			</div>

			{/* Botón principal - Solo si no está completado */}
			{currentStep !== "completed" && (
				<div className="text-center">
					<button
						onClick={startSequentialAuth}
						disabled={loading}
						className="w-full flex items-center justify-center px-6 py-3 border border-gray-300 rounded-lg shadow-sm bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
					>
						{loading ? (
							<>
								<div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
								{getButtonText()}
							</>
						) : (
							<>
								<svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
									<path
										fill="#4285f4"
										d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
									/>
									<path
										fill="#34a853"
										d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
									/>
									<path
										fill="#fbbc05"
										d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
									/>
									<path
										fill="#ea4335"
										d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
									/>
								</svg>
								{getButtonText()}
							</>
						)}
					</button>
				</div>
			)}

			{/* Mensaje de éxito cuando ambas están completadas */}
			{currentStep === "completed" && (
				<div className="text-center">
					<div className="flex items-center justify-center space-x-2 text-green-600 mb-4">
						<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
							<path
								fillRule="evenodd"
								d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
								clipRule="evenodd"
							/>
						</svg>
						<span className="font-medium text-lg">
							¡Autenticación completa!
						</span>
					</div>
					<p className="text-sm text-gray-600">Redirigiendo al dashboard...</p>
				</div>
			)}

			{/* Mensajes de error */}
			{error && (
				<div className="mt-3 p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
					<div className="flex items-start">
						<svg
							className="w-5 h-5 text-red-400 mr-2 mt-0.5 flex-shrink-0"
							fill="currentColor"
							viewBox="0 0 20 20"
						>
							<path
								fillRule="evenodd"
								d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
								clipRule="evenodd"
							/>
						</svg>
						<div className="whitespace-pre-line">{error}</div>
					</div>
				</div>
			)}
		</div>
	);
};
