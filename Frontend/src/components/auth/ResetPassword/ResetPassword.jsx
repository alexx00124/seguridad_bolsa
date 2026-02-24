import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { ROUTES } from "../../../utils/constants";
import { authAPI } from "../../../services/api/auth.api";
import { getPasswordRequirements } from "../../../utils/passwordValidation";

export const ResetPassword = () => {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const token = searchParams.get("token");

	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [success, setSuccess] = useState(false);
	const [error, setError] = useState("");
	const [passwordFocused, setPasswordFocused] = useState(false);

	const PASSWORD_REQUIREMENTS = getPasswordRequirements();
	const checkRequirement = (req) => req.test(password || "");
	const allPasswordRequirementsMet =
		PASSWORD_REQUIREMENTS.every(checkRequirement);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");

		if (!allPasswordRequirementsMet) {
			setError("La contrasena no cumple con los requisitos de seguridad.");
			return;
		}
		if (password !== confirmPassword) {
			setError("Las contrasenas no coinciden.");
			return;
		}

		setLoading(true);
		try {
			await authAPI.resetPassword({ token, password, confirmPassword });
			setSuccess(true);
		} catch (err) {
			const serverError = err?.response?.data?.error;
			if (serverError?.code === "INVALID_RESET_TOKEN") {
				setError("El enlace es invalido o ha expirado. Solicita uno nuevo.");
			} else {
				setError("Ocurrio un error. Intenta de nuevo mas tarde.");
			}
		} finally {
			setLoading(false);
		}
	};

	if (!token) {
		return (
			<div className="min-h-screen bg-slate-100 flex items-center justify-center relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
				<div className="max-w-md w-full space-y-8 relative z-10">
					<div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 text-center">
						<p className="text-red-600 mb-4">
							Enlace invalido. No se encontro un token de recuperacion.
						</p>
						<Link
							to={ROUTES.FORGOT_PASSWORD}
							className="text-blue-600 hover:text-blue-700 font-medium"
						>
							Solicitar nuevo enlace
						</Link>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-slate-100 flex items-center justify-center relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
			{/* Elementos decorativos */}
			<div className="absolute top-20 left-10 w-20 h-20 bg-blue-600 rounded-full opacity-10"></div>
			<div className="absolute bottom-20 right-10 w-32 h-32 bg-slate-700 rounded-full opacity-8"></div>
			<div className="absolute top-1/2 right-20 w-16 h-16 bg-blue-500 rounded-full opacity-12"></div>

			{/* Header con navegacion */}
			<div className="absolute top-0 left-0 w-full p-6">
				<div className="flex items-center justify-between">
					<Link
						to={ROUTES.HOME}
						className="flex items-center space-x-3 text-slate-700 hover:text-blue-600 transition-colors"
					>
						<div className="flex items-center space-x-6">
							<div className="relative group">
								<img
									src="/LOGOTIPO.png"
									alt="Logotipo"
									className="w-8 h-8 object-contain transform group-hover:scale-105 transition-all duration-300 opacity-90 group-hover:opacity-100"
									style={{
										filter:
											"drop-shadow(0 1px 3px rgba(2,0,102,0.15)) brightness(1.02)",
									}}
								/>
								<div className="absolute inset-0 rounded-lg bg-gradient-to-br from-blue-50 to-yellow-50 opacity-0 group-hover:opacity-30 transition-all duration-300 -z-10 blur-sm scale-110"></div>
							</div>

							<div className="flex items-center space-x-3 relative group cursor-pointer">
								<div className="relative transform transition-all duration-500 group-hover:scale-105">
									<div className="flex items-center space-x-3">
										<div className="relative">
											<h1 className="text-2xl font-black tracking-tight leading-none relative">
												<span
													style={{ color: "rgb(2,0,102)" }}
													className="relative z-10"
												>
													UDC
												</span>
											</h1>
										</div>
										<div className="relative flex items-center">
											<div
												className="w-1 h-6 rounded-full relative overflow-hidden transform group-hover:scale-110 transition-transform duration-500"
												style={{ backgroundColor: "rgb(255,203,0)" }}
											></div>
										</div>
										<div className="relative flex flex-col">
											<h2
												className="text-sm font-black tracking-wider leading-none relative"
												style={{ color: "rgb(211,30,41)" }}
											>
												EMPLEO
												<span
													className="absolute -top-1 -right-8 text-[8px] font-bold opacity-50 tracking-widest"
													style={{ color: "rgb(2,0,102)" }}
												>
													PORTAL
												</span>
											</h2>
											<div className="relative mt-0.5">
												<div
													className="h-0.5 w-full rounded-full relative overflow-hidden"
													style={{
														background: `linear-gradient(90deg, rgb(211,30,41) 0%, rgb(255,150,50) 50%, rgb(255,203,0) 100%)`,
													}}
												></div>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</Link>
					<Link
						to={ROUTES.HOME}
						className="flex items-center justify-center text-slate-600 hover:text-slate-800 transition-all duration-200 bg-white bg-opacity-80 hover:bg-opacity-100 p-3 rounded-full border border-slate-200 hover:border-slate-300 hover:shadow-sm"
						title="Ir al inicio"
					>
						<svg
							className="w-6 h-6"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
							xmlns="http://www.w3.org/2000/svg"
						>
							<title>Ir al inicio</title>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M3 12l2-2m0 0l7-7 7 7m-9 2v6a2 2 0 002 2h4a2 2 0 002-2v-6m-6 0H3"
							/>
						</svg>
					</Link>
				</div>
			</div>

			<div className="max-w-md w-full space-y-8 relative z-10">
				<div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
					<div className="text-center mb-8">
						<div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
							<svg
								className="w-8 h-8 text-white"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<title>Icono de candado</title>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
								/>
							</svg>
						</div>
						<h2 className="text-3xl font-bold text-gray-900 mb-2">
							Restablecer <span className="text-blue-600">Contraseña</span>
						</h2>
						{success ? (
							<p className="text-green-600">
								Tu contraseña ha sido actualizada correctamente.
							</p>
						) : (
							<p className="text-gray-600">Ingresa tu nueva contraseña.</p>
						)}
					</div>

					{success ? (
						<div className="text-center">
							<button
								type="button"
								onClick={() => navigate(ROUTES.AUTH)}
								className="py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-all duration-200 cursor-pointer"
							>
								Ir a iniciar sesion
							</button>
						</div>
					) : (
						<form onSubmit={handleSubmit} className="space-y-6">
							<div>
								<label
									htmlFor="password"
									className="block text-sm font-medium text-gray-700 mb-2"
								>
									Nueva contrasena
								</label>
								<input
									id="password"
									name="password"
									type="password"
									required
									minLength={8}
									className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white text-lg"
									placeholder="Minimo 8 caracteres"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									onFocus={() => setPasswordFocused(true)}
									onBlur={() => setPasswordFocused(false)}
								/>
								{(passwordFocused || password) && (
									<div className="mt-2 p-2 bg-gray-50 rounded-md border border-gray-200">
										<p className="text-xs text-gray-600 mb-1">
											La contrasena debe tener:
										</p>
										<div className="grid grid-cols-2 gap-1">
											{PASSWORD_REQUIREMENTS.map((req) => (
												<div
													key={req.key}
													className={`text-xs flex items-center gap-1 ${
														checkRequirement(req)
															? "text-green-600"
															: "text-gray-400"
													}`}
												>
													<span>{checkRequirement(req) ? "✓" : "○"}</span>
													<span>{req.label}</span>
												</div>
											))}
										</div>
									</div>
								)}
							</div>

							<div>
								<label
									htmlFor="confirmPassword"
									className="block text-sm font-medium text-gray-700 mb-2"
								>
									Confirmar contraseña
								</label>
								<input
									id="confirmPassword"
									name="confirmPassword"
									type="password"
									required
									minLength={8}
									className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white text-lg"
									placeholder="Repite tu contraseña"
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
								/>
							</div>

							{error && (
								<div className="text-red-600 text-sm text-center">{error}</div>
							)}

							<button
								type="submit"
								disabled={
									loading ||
									!password ||
									!confirmPassword ||
									!allPasswordRequirementsMet
								}
								className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
							>
								{loading ? "Actualizando..." : "Restablecer contrasena"}
							</button>
						</form>
					)}
				</div>
			</div>
		</div>
	);
};
