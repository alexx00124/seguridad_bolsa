import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContextt";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { dataAPI } from "../../../services/api/getData.api.js";

export const EmailRegister = () => {
	const { executeRecaptcha } = useGoogleReCaptcha();
	const [formData, setFormData] = useState({
		email: "",
		password: "",
		firstName: "",
		secondName: "",
		firstLastName: "",
		secondLastName: "",
		documentType: "",
		documentNumber: "",
		phoneNumber: "",
		country: "",
		city: "",
		birthDate: "",
		confirmPassword: "",
	});

	const [formPart, setFormPart] = useState(1);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [isRecaptchaReady, setIsRecaptchaReady] = useState(false);
	const [documentTypes, setDocumentTypes] = useState([]);
	const [countries, setCountries] = useState([]);
	const [cities, setCities] = useState([]);
	const [showPassword, setShowPassword] = useState(false);
	const { registerWithEmail } = useAuth();
	const navigate = useNavigate();

	const isPart1Valid =
		formData.firstName.trim() &&
		formData.firstLastName.trim() &&
		formData.secondLastName.trim() &&
		formData.email.trim() &&
		formData.password &&
		formData.confirmPassword &&
		formData.password === formData.confirmPassword;
	const isPart2Valid =
		formData.documentType &&
		formData.documentNumber.trim() &&
		formData.country &&
		formData.city &&
		formData.phoneNumber.trim() &&
		formData.birthDate;

	const isPasswordMatch =
		formData.firstName.trim() &&
		formData.firstLastName.trim() &&
		formData.secondLastName.trim() &&
		formData.email.trim() &&
		formData.password &&
		formData.confirmPassword &&
		formData.password !== formData.confirmPassword;

	//traer datos de tipos de documento, países y ciudades desde la API
	useEffect(() => {
		//Esta variable se implementa para evitar el bug de "Can't perform a React state update on an unmounted component"
		let mounted = true;

		async function fetchDocumentTypes() {
			try {
				const data = await dataAPI.getDocumentType();
				if (mounted) {
					setDocumentTypes(data);
					setFormData((prev) => {
						if (prev.documentType || data.length === 0) {
							return prev;
						}
						return {
							...prev,
							documentType: String(data[0]?.id ?? ""),
						};
					});
				}
			} catch (e) {
				console.error("Error fetching document types:", e);
				if (mounted)
					setDocumentTypes([{ nombre: "Without conexion with API" }]);
			}
		}

		async function fetchCountries() {
			try {
				const data = await dataAPI.getCountries();
				if (mounted) setCountries(data);
			} catch (e) {
				console.error("Error fetching countries:", e);
				if (mounted) setCountries([{ nombre: "Without conexion with API" }]);
			}
		}

		async function fetchCities() {
			try {
				const data = await dataAPI.getCities();
				if (mounted) setCities(data);
			} catch (e) {
				console.error("Error fetching cities:", e);
				if (mounted) setCities([{ nombre: "Without conexion with API" }]);
			}
		}

		fetchCountries();
		fetchDocumentTypes();
		fetchCities();

		return () => {
			mounted = false;
		};
	}, []);

	useEffect(() => {
		if (executeRecaptcha) {
			setIsRecaptchaReady(true);
		}
	}, [executeRecaptcha]);

	const handleChange = (e) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: value,
			...(name === "country" ? { city: "" } : {}),
		}));
		console.log(formData);
	};

	const selectedCountryId = Number(formData.country);
	const filteredCities = cities.filter(
		(city) => Number(city.countryId) === selectedCountryId,
	);

	const handleChangePart = () => {
		if (formPart === 1) {
			setFormPart(2);
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setLoading(true);
		setError("");
		if (!executeRecaptcha) {
			setError("reCAPTCHA no está listo. Intenta de nuevo.");
			setLoading(false);
			return;
		}
		try {
			// Generar token reCAPTCHA
			const recaptchaToken = await executeRecaptcha("register");
			const payload = {
				...formData,
				recaptchaToken,
			};
			console.log("[register] payload", payload);
			await registerWithEmail(payload);

			navigate("/dashboard");
		} catch (error) {
			if (error.response?.status === 401) {
				setError("Email o contraseña incorrectos.");
			} else if (error.response?.status === 409) {
				setError("El usuario ya existe. Inicia sesión.");
			} else if (error.response?.status === 403) {
				setError("Verificación de seguridad fallida.");
			} else {
				setError("Error al registrarse. Inténtalo de nuevo.");
			}
		} finally {
			setLoading(false);
		}
	};

	return (
		<form
			onSubmit={handleSubmit}
			className="flex flex-col items-center w-full max-w-3xl mx-auto"
		>
			{formPart === 1 && (
				<div className="w-full mb-6 space-y-5">
					<div className="w-full flex flex-col gap-4">
						<div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
							<div>
								<label
									htmlFor=""
									className="block text-sm font-medium text-gray-700 mb-1 w-full"
								>
									Primer Nombre{" "}
									<span className="text-red-600 font-bold">*</span>
								</label>
								<input
									type="text"
									id="firstName"
									name="firstName"
									value={formData.firstName}
									onChange={handleChange}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
									placeholder="Primer Nombre"
								/>
							</div>
							<div>
								<label
									htmlFor=""
									className="block text-sm font-medium text-gray-700 mb-1 w-full"
								>
									Segundo Nombre
								</label>
								<input
									type="text"
									id="secondName"
									name="secondName"
									value={formData.secondName}
									onChange={handleChange}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
									placeholder="Segundo Nombre"
								/>
							</div>
						</div>
						<div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
							<div>
								<label
									htmlFor=""
									className="block text-sm font-medium text-gray-700 mb-1 w-full"
								>
									Primer Apellido{" "}
									<span className="text-red-600 font-bold">*</span>
								</label>
								<input
									type="text"
									id="firstLastName"
									name="firstLastName"
									value={formData.firstLastName}
									onChange={handleChange}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
									placeholder="Primer Apellido"
								/>
							</div>
							<div>
								<label
									htmlFor=""
									className="block text-sm font-medium text-gray-700 mb-1 w-full"
								>
									Segundo Apellido{" "}
									<span className="text-red-600 font-bold">*</span>
								</label>
								<input
									type="text"
									id="secondLastName"
									name="secondLastName"
									value={formData.secondLastName}
									onChange={handleChange}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
									placeholder="Segundo Apellido"
								/>
							</div>
						</div>
					</div>

					<label
						htmlFor="email"
						className="block text-sm font-medium text-gray-700 mb-1 w-full"
					>
						Email <span className="text-red-600 font-bold">*</span>
					</label>
					<input
						type="email"
						id="email"
						name="email"
						value={formData.email}
						onChange={handleChange}
						required
						className="w-full px-3 py-2 border mb-3 border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
						placeholder="tu-email@gmail.com"
					/>

					{/* Input de Contraseña */}

					<div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
						<div>
							<label
								htmlFor="password"
								className="block text-sm font-medium text-gray-700 mb-1"
							>
								Contraseña <span className="text-red-600 font-bold">*</span>
							</label>
							<div className="relative">
								<input
									type={showPassword ? "text" : "password"}
									id="password"
									name="password"
									value={formData.password}
									onChange={handleChange}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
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

						{/* Finalización del input de contraseña */}

						{/* Inicio del input de confirmación de contraseña */}

						<div>
							<label
								htmlFor="password"
								className="block text-sm font-medium text-gray-700 mb-1"
							>
								Confirmar Contraseña{" "}
								<span className="text-red-600 font-bold">*</span>
							</label>
							<div className="relative">
								<input
									type={showPassword ? "text" : "password"}
									id="confirmPassword"
									name="confirmPassword"
									value={formData.confirmPassword}
									onChange={handleChange}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
									placeholder="Confirma tu contraseña"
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
							{/* Finalización del input de confirmación de contraseña */}
						</div>
					</div>
				</div>
			)}

			{formPart === 2 && (
				<div className="w-full mb-8">
					<div className="grid grid-cols-2 w-full gap-5">
						<div>
							<label
								htmlFor=""
								className="block text-sm font-medium text-gray-700 mb-1 w-full"
							>
								Tipo de documento
							</label>
							<select
								name="documentType"
								id="documentType"
								value={formData.documentType}
								onChange={handleChange}
								className="w-full px-3 py-2 mb-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
							>
								{documentTypes.map((type) => (
									<option key={type.id} value={type.id}>
										{type.nombre}
									</option>
								))}
							</select>
						</div>
						<div>
							<label
								htmlFor=""
								className="block text-sm font-medium text-gray-700 mb-1 w-full"
							>
								Número de documento
							</label>
							<input
								type="text"
								id="documentNumber"
								name="documentNumber"
								value={formData.documentNumber}
								onChange={handleChange}
								required
								className="w-full px-3 py-2 mb-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
								placeholder="Tu cédula"
							/>
						</div>
					</div>
					<div className="grid grid-cols-2 w-full gap-5">
						<div>
							<label
								htmlFor=""
								className="block text-sm font-medium text-gray-700 mb-1 w-full"
							>
								País
							</label>
							<select
								name="country"
								id="country"
								value={formData.country}
								onChange={handleChange}
								className="w-full px-3 py-2 mb-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
							>
								{countries.map((country) => (
									<option key={country.id} value={country.id}>
										{country.nombre}
									</option>
								))}
							</select>
						</div>
						<div>
							<label
								htmlFor=""
								className="block text-sm font-medium text-gray-700 mb-1 w-full"
							>
								Ciudad
							</label>
							<select
								name="city"
								id="city"
								value={formData.city}
								onChange={handleChange}
								className="w-full px-3 py-2 mb-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
							>
								{filteredCities.map((city) => (
									<option key={city.id} value={city.id}>
										{city.nombre}
									</option>
								))}
							</select>
						</div>
					</div>
					<div className="w-full grid grid-cols-2 gap-5">
						<div>
							<label
								htmlFor=""
								className="block text-sm font-medium text-gray-700 mb-1 w-full"
							>
								Número de teléfono
							</label>
							<input
								type="text"
								id="phoneNumber"
								name="phoneNumber"
								value={formData.phoneNumber}
								onChange={handleChange}
								required
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
								placeholder="Tu número de teléfono"
							/>
						</div>
						<div>
							<label
								htmlFor=""
								className="block text-sm font-medium text-gray-700 mb-1 w-full"
							>
								Fecha de nacimiento
							</label>
							<input
								type="date"
								id="birthDate"
								name="birthDate"
								value={formData.birthDate}
								onChange={handleChange}
								required
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
							/>
						</div>
					</div>
				</div>
			)}

			{!isPart1Valid && (
				<div className="text-sm mb-5 font-extralight text-red-600 text-center bg-red-50 p-3 rounded-md border border-red-200">
					{isPasswordMatch
						? "Las contraseñas no coinciden. Por favor verifica."
						: "Por favor completa todos los campos requeridos en esta sección para continuar."}
				</div>
			)}

			{!isPart2Valid && formPart === 2 && (
				<div className="text-sm mb-5 font-extralight text-red-600 text-center bg-red-50 p-3 rounded-md border border-red-200">
					Por favor completa todos los campos requeridos en esta sección para
					continuar.
				</div>
			)}

			{formPart === 1 && (
				<button
					type="button"
					onClick={handleChangePart}
					disabled={loading || !isPart1Valid}
					className="w-[85%] mb-3 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
				>
					Continuar
				</button>
			)}

			{formPart === 2 && (
				<div className="w-full grid grid-cols-[30%_70%] gap-2">
					<button
						type="button"
						onClick={() => setFormPart(1)}
						disabled={loading}
						className="w-full mb-3 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
					>
						Volver
					</button>
					<button
						type="submit"
						disabled={loading || !isPart2Valid || !isRecaptchaReady}
						className="w-full mb-3 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
					>
						{loading ? (
							<div className="flex items-center">
								<div className="animate-spin  rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
								Registrando...
							</div>
						) : (
							"Registrarme"
						)}
					</button>
				</div>
			)}

			{formPart === 2 && !isRecaptchaReady && (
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
