import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { authAPI } from "../../../services/api/auth.api";
import { ROUTES } from "../../../utils/constants";

export const ResetPassword = () => {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const [formData, setFormData] = useState({
		password: "",
		confirmPassword: "",
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [token, setToken] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);

	useEffect(() => {
		const tokenFromUrl = searchParams.get("token");
		if (!tokenFromUrl) {
			navigate(ROUTES.AUTH);
		} else {
			setToken(tokenFromUrl);
		}
	}, [searchParams, navigate]);

	const handleChange = (e) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));
		setError("");
	};

	const validatePassword = (password) => {
		if (password.length < 8) {
			return "La contraseña debe tener al menos 8 caracteres";
		}

		const hasUppercase = /[A-Z]/.test(password);
		const hasLowercase = /[a-z]/.test(password);
		const hasNumber = /\d/.test(password);

		if (!hasUppercase || !hasLowercase || !hasNumber) {
			return "La contraseña debe contener al menos: una mayúscula (A-Z), una minúscula (a-z) y un número (0-9)";
		}

		return null;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setLoading(true);
		setError("");

		// Validate password strength
		const passwordError = validatePassword(formData.password);
		if (passwordError) {
			setError(passwordError);
			setLoading(false);
			return;
		}

		if (formData.password !== formData.confirmPassword) {
			setError("Las contraseñas no coinciden");
			setLoading(false);
			return;
		}

		try {
			const response = await authAPI.resetPassword(
				token,
				formData.password,
				formData.confirmPassword,
			);
			alert("Contraseña restablecida exitosamente");
			navigate(ROUTES.AUTH);
		} catch (error) {
			console.error("Reset password error:", error);
			if (error.response?.status === 400) {
				setError(error.response?.data?.error || "Token inválido o expirado");
			} else {
				setError("Error al restablecer la contraseña");
			}
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-slate-100 flex items-center justify-center relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
			{/* Elementos decorativos */}
			<div className="absolute top-20 left-10 w-20 h-20 bg-blue-600 rounded-full opacity-10"></div>
			<div className="absolute bottom-20 right-10 w-32 h-32 bg-slate-700 rounded-full opacity-8"></div>
			<div className="absolute top-1/2 right-20 w-16 h-16 bg-blue-500 rounded-full opacity-12"></div>

			{/* Header con navegación */}
			<div className="absolute top-0 left-0 w-full p-6">
				<div className="flex items-center justify-between">
					<Link
						to={ROUTES.HOME}
						className="flex items-center space-x-3 text-slate-700 hover:text-blue-600 transition-colors"
					>
						<div className="flex items-center space-x-6">
							{/* Imagen del logotipo integrada */}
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
								{/* Sutil resplandor en hover */}
								<div className="absolute inset-0 rounded-lg bg-gradient-to-br from-blue-50 to-yellow-50 opacity-0 group-hover:opacity-30 transition-all duration-300 -z-10 blur-sm scale-110"></div>
							</div>

							{/* Logo textual UDC | EMPLEO */}
							<div className="flex items-center space-x-3 relative group cursor-pointer">
								<div className="relative transform transition-all duration-500 group-hover:scale-105">
									<div className="flex items-center space-x-3">
										{/* UDC */}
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

										{/* Separador */}
										<div className="relative flex items-center">
											<div
												className="w-1 h-6 rounded-full relative overflow-hidden transform group-hover:scale-110 transition-transform duration-500"
												style={{ backgroundColor: "rgb(255,203,0)" }}
											></div>
										</div>

										{/* EMPLEO */}
										<div className="relative flex flex-col">
											<h2
												className="text-sm font-black tracking-wider leading-none relative"
												style={{ color: "rgb(211,30,41)" }}
											>
												EMPLEO
												{/* PORTAL */}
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
						{/* Ícono de casa más grande */}
						<svg
							className="w-6 h-6"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
							xmlns="http://www.w3.org/2000/svg"
						>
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
						<p className="text-gray-600">Ingresa tu nueva contraseña</p>
					</div>

					<form className="space-y-6" onSubmit={handleSubmit}>
						<div className="space-y-4">
							<div>
								<label
									htmlFor="password"
									className="block text-sm font-medium text-gray-700 mb-2"
								>
									Nueva contraseña
								</label>
								<div className="relative">
									<input
										id="password"
										name="password"
										type={showPassword ? "text" : "password"}
										required
										className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
										placeholder="Mínimo 8 caracteres, mayúscula, minúscula y número"
										value={formData.password}
										onChange={handleChange}
									/>
									<button
										type="button"
										className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-blue-600 transition-colors"
										onClick={() => setShowPassword(!showPassword)}
									>
										{showPassword ? (
											<svg
												className="h-5 w-5"
												fill="none"
												viewBox="0 0 24 24"
												stroke="currentColor"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
												/>
											</svg>
										) : (
											<svg
												className="h-5 w-5"
												fill="none"
												viewBox="0 0 24 24"
												stroke="currentColor"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
												/>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
												/>
											</svg>
										)}
									</button>
								</div>
								<p className="mt-1 text-xs text-gray-500">
									Debe contener al menos: una mayúscula (A-Z), una minúscula
									(a-z) y un número (0-9)
								</p>
							</div>
							<div>
								<label
									htmlFor="confirmPassword"
									className="block text-sm font-medium text-gray-700 mb-2"
								>
									Confirmar contraseña
								</label>
								<div className="relative">
									<input
										id="confirmPassword"
										name="confirmPassword"
										type={showConfirmPassword ? "text" : "password"}
										required
										className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
										placeholder="Confirma tu contraseña"
										value={formData.confirmPassword}
										onChange={handleChange}
									/>
									<button
										type="button"
										className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-blue-600 transition-colors"
										onClick={() => setShowConfirmPassword(!showConfirmPassword)}
									>
										{showConfirmPassword ? (
											<svg
												className="h-5 w-5"
												fill="none"
												viewBox="0 0 24 24"
												stroke="currentColor"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
												/>
											</svg>
										) : (
											<svg
												className="h-5 w-5"
												fill="none"
												viewBox="0 0 24 24"
												stroke="currentColor"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
												/>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
												/>
											</svg>
										)}
									</button>
								</div>
							</div>
						</div>

						{error && (
							<div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg border border-red-200">
								{error}
							</div>
						)}

						<div>
							<button
								type="submit"
								disabled={loading}
								className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all duration-200 shadow-md hover:shadow-lg"
							>
								{loading ? "Restableciendo..." : "Restablecer contraseña"}
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
};
