import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import { AuthRedirect } from "../../components/common/AuthRedirect/AuthRedirect.jsx";
import { GoogleAuth } from "../../components/auth/GoogleAuth/GoogleAuth.jsx";
import { ROUTES } from "../../utils/constants.js";
import { LogoLayout } from "../../assets/layout/LogoLayout.jsx";
import { House } from "lucide-react";
import { EmailLogin } from "../../components/auth/AuthForms/EmailLogin.jsx";
import { EmailRegister } from "../../components/auth/AuthForms/EmailRegister.jsx";

export const LoginPage = () => {
	const navigate = useNavigate();
	const [form, setForm] = useState("login");

	const handleChange = () => {
		if (form == "login") {
			setForm("register");
		} else {
			setForm("login")
		}
	};

	const handleHomeClick = (e) => {
		e.preventDefault();
		e.stopPropagation();
		try {
			navigate("/");
		} catch (error) {
			console.error("Error con navigate:", error);
			window.location.href = "/";
		}
	};

	return (
		<AuthRedirect>
			<div className="h-screen bg-slate-50 flex flex-col items-center justify-center relative overflow-hidden px-4 pt-12">
				{/* Logo superior */}
				<LogoLayout />

				{/* Botón de casa con múltiples soluciones de fallback */}
				<div className="absolute top-6 right-6 z-50" style={{ zIndex: 9999 }}>
					{/* Solución 1: Button con navigate */}
					<button
						onClick={handleHomeClick}
						onMouseDown={(e) => e.preventDefault()}
						className="bg-white hover:bg-slate-100 p-3 rounded-full shadow-lg transition-all duration-300 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 cursor-pointer"
						title="Ir al inicio"
						type="button"
						style={{
							pointerEvents: "auto",
							position: "relative",
							zIndex: 9999,
						}}
					>
						<House className="text-slate-800" />
					</button>
				</div>

				{/* Elementos decorativos de fondo */}

				{/* Contenido principal */}
				<div className="relative z-10 w-full max-w-xl mx-auto mb-">
					<div className="bg-white p-12 rounded-2xl shadow-xl border border-slate-200 relative overflow-hidden">
						{/* Barra superior */}
						<div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>

						{/* Header */}
						<div className="text-center mb-5">
							<div className="relative mx-auto mb-6">
								<div className="absolute -top-2 -right-2 w-6 h-6 bg-purple-500 rounded-full"></div>
								<div className="absolute -bottom-1 -left-1 w-4 h-4 bg-indigo-500 rounded-full"></div>
							</div>
							<h1 className="text-5xl font-bold text-slate-800 mb-3">
								{form == "login" ? ("Bienvenido") : ("Registrate") }
							</h1>
							<p className="text-slate-600 font-light text-lg">
								Ingresa en tu portal UDC Empleo
							</p>
						</div>

						{/* Texto Google */}

						{form == "login" ? (
							<div className="mb-3">
								<EmailLogin />
							</div>
						) : (
							<div className="mb-3">
								<EmailRegister />
							</div>
						)}

						<div className="relative mb-3">
							<div className="absolute inset-0 flex items-center">
								<div className="w-full border-t border-slate-200"></div>
							</div>
							<div className="relative flex justify-center text-sm">
								<span className="px-4 bg-white text-slate-500 font-medium">
									O
								</span>
							</div>
						</div>

						<div className="mb-8 flex justify-center">
							<div className="w-full max-w-xs">
								<GoogleAuth className="w-full" />
							</div>
						</div>

						<div className="w-full text-center">
							{form == "login" ? (
								<p>
								¿No tienes una cuenta?{" "}
								<span
									className="text-blue-600 font-medium hover:underline cursor-pointer"
									onClick={() => handleChange()}
								>
									Registrate
								</span>
							</p>
							) : (
								<p>
								¿Ya tienes una cuenta?{" "}
								<span
									className="text-blue-600 font-medium hover:underline cursor-pointer"
									onClick={() => handleChange()}
								>
									Iniciar Sesión
								</span>
							</p>
							)
						}
						</div>

						{/* Separador */}

						{/* Enlace recuperar contraseña */}

						{/* Decorativos internos */}
						<div className="absolute -bottom-6 -right-6 w-12 h-12 bg-blue-100 rounded-full"></div>
						<div className="absolute top-4 left-1 w-8 h-8 bg-purple-100 rounded-full"></div>
						<div className="absolute top-1/2 -right-4 w-6 h-6 bg-indigo-200 rounded-full"></div>
					</div>
				</div>
			</div>
		</AuthRedirect>
	);
};
