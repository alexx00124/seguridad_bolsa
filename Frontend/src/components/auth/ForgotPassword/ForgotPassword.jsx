import { useState } from "react";
import { LogoLayout } from "../../../assets/layout/LogoLayout.jsx";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../../utils/constants.js";
import { authAPI } from "../../../services/api/auth.api.js";

export const ForgotPassword = () => {
	const [email, setEmail] = useState("");
	const [loading, setLoading] = useState(false);
	const [sent, setSent] = useState(false);
	const [error, setError] = useState("");
	const navigate = useNavigate();

	const handleBackToLogin = () => {
		navigate(ROUTES.AUTH);
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		setLoading(true);
		try {
			await authAPI.forgotPassword(email);
			setSent(true);
		} catch {
			setError("Ocurrio un error. Intenta de nuevo mas tarde.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-radial from-slate-50 from-50% to-slate-300 relative overflow-hidden">
			{/* Logo superior */}
			<LogoLayout />

			{/* Elementos decorativos de fondo */}
			<div className="absolute top-20 left-20 w-24 h-24 bg-blue-600 rounded-full opacity-10"></div>
			<div className="absolute bottom-32 right-16 w-16 h-16 bg-slate-700 rounded-full opacity-8"></div>
			<div className="absolute top-1/3 right-1/4 w-8 h-8 bg-blue-500 rounded-full opacity-12"></div>
			<div className="absolute bottom-1/4 left-1/4 w-12 h-12 bg-slate-600 rounded-full opacity-10"></div>

			{/* Formulario */}
			<div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-24 sm:py-28">
				<div className="bg-white p-12 rounded-2xl shadow-lg border border-gray-200 max-w-lg">
					{/* Icono de usuario y titulo */}
					<div className="text-center mb-8">
						<div className="w-24 h-24 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-6 shadow-md">
							<svg
								className="w-12 h-12 text-white"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<title>Icono de usuario</title>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
								/>
							</svg>
						</div>
						<h2 className="text-3xl font-bold text-gray-900 mb-2">
							Recuperar contrasenia
						</h2>
						{sent ? (
							<p className="text-green-600 text-base">
								Si el correo esta registrado, recibiras un enlace de
								recuperacion. Revisa tu bandeja de entrada.
							</p>
						) : (
							<p className="text-gray-600 text-base">
								Ingresa tu correo electronico y te enviaremos un enlace para
								restablecer tu contrasenia.
							</p>
						)}
					</div>

					{!sent && (
						<form onSubmit={handleSubmit} className="space-y-6">
							<div>
								<label
									htmlFor="email"
									className="block text-sm font-medium text-gray-700 mb-2"
								>
									Email
								</label>
								<div className="relative">
									<input
										id="email"
										name="email"
										type="email"
										required
										className="w-full px-5 py-3 pl-14 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white text-lg"
										placeholder="tu-email@gmail.com"
										value={email}
										onChange={(e) => setEmail(e.target.value.trim())}
									/>
									<svg
										className="w-6 h-6 text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<title>Icono de correo</title>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
										/>
									</svg>
								</div>
							</div>

							{error && (
								<div className="text-red-600 text-sm text-center">{error}</div>
							)}

							<button
								type="submit"
								disabled={loading || !email}
								className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
							>
								{loading ? "Enviando..." : "Enviar enlace de recuperacion"}
							</button>

							<div className="text-center mt-6">
								<button
									type="button"
									onClick={handleBackToLogin}
									style={{ cursor: "pointer" }}
									className="text-blue-600 hover:text-blue-700 font-medium transition-all duration-200 text-sm inline-flex items-center px-4 py-2 rounded-lg border border-transparent active:scale-95 cursor-pointer"
								>
									<svg
										className="w-4 h-4 mr-2"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<title>Volver</title>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M10 19l-7-7m0 0l7-7m-7 7h18"
										/>
									</svg>
									Volver al inicio de sesion
								</button>
							</div>
						</form>
					)}

					{sent && (
						<div className="text-center mt-6">
							<button
								type="button"
								onClick={handleBackToLogin}
								style={{ cursor: "pointer" }}
								className="text-blue-600 hover:text-blue-700 font-medium transition-all duration-200 text-sm inline-flex items-center px-4 py-2 rounded-lg border border-transparent active:scale-95 cursor-pointer"
							>
								<svg
									className="w-4 h-4 mr-2"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<title>Volver</title>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M10 19l-7-7m0 0l7-7m-7 7h18"
									/>
								</svg>
								Volver al inicio de sesion
							</button>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};
