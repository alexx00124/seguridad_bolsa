import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContextt";
import { ROUTES } from "../../../utils/constants";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";

export const EmailLogin = () => {
	const { executeRecaptcha } = useGoogleReCaptcha();
	const [formData, setFormData] = useState({
		email: "",
		password: "",
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [isRecaptchaReady, setIsRecaptchaReady] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const { loginWithEmail } = useAuth();
	const navigate = useNavigate();
	const handleChange = (e) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setLoading(true);
		setError("");
		if (!executeRecaptcha) {
			setError("Verificación de seguridad no disponible. Intenta de nuevo.");
			setLoading(false);
			return;
		}
		try {
			// Generar token reCAPTCHA
			const recaptchaToken = await executeRecaptcha("login");
			await loginWithEmail({
				email: formData.email,
				password: formData.password,
				recaptchaToken, // enviado al backend
			});
			navigate("/dashboard");
		} catch (error) {
			if (error.response?.status === 401) {
				setError("Email o contraseña incorrectos.");
			} else if (error.response?.status === 403) {
				setError("Verificación de seguridad fallida.");
			} else {
				setError("Error al iniciar sesión. Inténtalo de nuevo.");
			}
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (executeRecaptcha) {
			setIsRecaptchaReady(true);
		}
	}, [executeRecaptcha]);

	return (
		<form
			onSubmit={handleSubmit}
			className="space-y-4 flex flex-col items-center w-full"
		>
			<div className="w-full">
				<label
					htmlFor="email"
					className="block text-sm font-medium text-gray-700 mb-1 w-full"
				>
					Email
				</label>
				<input
					type="email"
					id="email"
					name="email"
					value={formData.email}
					onChange={handleChange}
					required
					className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
					placeholder="tu-email@gmail.com"
				/>
			</div>

			<div className="w-full mb-3">
				<label
					htmlFor="password"
					className="block text-sm font-medium text-gray-700 mb-1"
				>
					Contraseña
				</label>
				<div className="relative">
					<input
						type={showPassword ? "text" : "password"}
						id="password"
						name="password"
						value={formData.password}
						onChange={handleChange}
						required
						className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
						placeholder="Tu contraseña"
					/>
					<button
						type="button"
						className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-blue-500 transition-colors"
						onClick={() => setShowPassword(!showPassword)}
					>
						{showPassword ? (
							<svg
								className="h-5 w-5"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<title>Mostrar contraseña</title>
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
								<title>Ocultar contraseña</title>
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

			<div className="w-full text-end mb-3">
				<Link
					to={ROUTES.FORGOT_PASSWORD}
					className="text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors duration-300 hover:underline"
				>
					¿Olvidaste tu contraseña?
				</Link>
			</div>

			<button
				type="submit"
				disabled={loading || !isRecaptchaReady}
				className="w-[85%] mb-3 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
			>
				{loading ? (
					<div className="flex items-center">
						<div className="animate-spin  rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
						Iniciando sesión...
					</div>
				) : (
					"Iniciar sesión"
				)}
			</button>

			{!isRecaptchaReady && (
				<div className="text-xs text-gray-500 text-center">
					Cargando verificación de seguridad...
				</div>
			)}

			{error && (
				<div className="text-sm text-red-600 text-center bg-red-50 p-3 rounded-md border border-red-200">
					{error}
				</div>
			)}
		</form>
	);
};
