import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ROUTES } from "../../utils/constants.js";
import { LogoLayout } from "../../assets/layout/LogoLayout.jsx";

export const ErrorPage = () => {
	const navigate = useNavigate();
	const location = useLocation();

	const errorInfo = location.state?.error || {
		status: 404,
		message: "Página no encontrada",
	};

	const getErrorMessage = (status) => {
		switch (status) {
			case 404:
				return {
					title: "Página no encontrada",
					description:
						"La página que estás buscando no existe o ha sido movida a otra ubicación.",
					subtitle: "Oops!",
				};
			case 500:
				return {
					title: "Error interno del servidor",
					description:
						"Ocurrió un problema en nuestros servidores. Por favor, inténtalo de nuevo más tarde.",
					subtitle: "Error del servidor",
				};
			case 403:
				return {
					title: "Acceso denegado",
					description:
						"No tienes los permisos necesarios para acceder a esta página.",
					subtitle: "Sin autorización",
				};
			default:
				return {
					title: "Algo salió mal",
					description:
						"Ha ocurrido un error inesperado. Estamos trabajando para solucionarlo.",
					subtitle: "Error",
				};
		}
	};

	const errorData = getErrorMessage(errorInfo.status);

	const handleGoHome = () => {
		navigate(ROUTES.HOME, { replace: true });
	};

	const handleGoBack = () => {
		if (window.history.length > 1) {
			navigate(-1);
		} else {
			navigate(ROUTES.HOME, { replace: true });
		}
	};

	return (
		<div className="min-h-screen bg-gray-50 flex flex-col">
			{/* Logo superior */}
			<div className="pt-8 px-6">
				<LogoLayout />
			</div>

			{/* Contenido principal */}
			<div className="flex-1 flex items-center justify-center px-6">
				<div className="text-center w-full max-w-2xl">
					{/* Código de error grande */}
					<div className="text-gray-300 font-bold text-[12rem] sm:text-[16rem] md:text-[20rem] leading-none mb-4">
						{errorInfo.status}
					</div>

					{/* Subtítulo */}
					<h1 className="text-4xl font-bold text-gray-800 mb-4">
						{errorData.subtitle}
					</h1>

					{/* Título principal */}
					<h2 className="text-2xl font-semibold text-gray-600 mb-6">
						{errorData.title}
					</h2>

					{/* Descripción */}
					<p className="text-gray-500 text-lg mb-12 max-w-lg mx-auto leading-relaxed">
						{errorData.description}
					</p>

					{/* Botones de acción */}
					<div className="flex flex-col sm:flex-row gap-4 justify-center">
						<button
							onClick={handleGoBack}
							className="px-8 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition-colors"
						>
							Volver atrás
						</button>
						<button
							onClick={handleGoHome}
							className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
						>
							Ir al inicio
						</button>
					</div>

					{/* Mensaje de ayuda */}
					<p className="text-gray-400 text-sm mt-16">
						Si continúas teniendo problemas, contacta con nuestro equipo de
						soporte.
					</p>
				</div>
			</div>
		</div>
	);
};
