import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContextt";
import { getPasswordRequirements } from "../../../utils/passwordValidation";

const DOCUMENT_TYPES = [
	{ value: "CC", label: "Cédula de ciudadanía" },
	{ value: "CE", label: "Cédula de extranjería" },
	{ value: "TI", label: "Tarjeta de identidad" },
	{ value: "PAS", label: "Pasaporte" },
];

const ROLES = [
	{ value: "ESTUDIANTE", label: "Estudiante" },
	{ value: "FUNCIONARIO", label: "Funcionario" },
];

const STUDENT_TYPES = [
	{ value: "ACTIVO", label: "Estudiante activo" },
	{ value: "EGRESADO", label: "Egresado" },
];

const PASSWORD_REQUIREMENTS = getPasswordRequirements();

export const EmailRegister = () => {
	const [formData, setFormData] = useState({
		email: "",
		password: "",
		confirmPassword: "",
		primerNombre: "",
		segundoNombre: "",
		primerApellido: "",
		segundoApellido: "",
		tipoDocumento: "",
		numeroDocumento: "",
		rol: "",
		subtipoEstudiante: "",
		aceptoTerminos: false,
	});

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [passwordFocused, setPasswordFocused] = useState(false);
	const { registerWithEmail } = useAuth();
	const navigate = useNavigate();

	const checkRequirement = (req) => req.test(formData.password || "");
	const allPasswordRequirementsMet =
		PASSWORD_REQUIREMENTS.every(checkRequirement);

	const isPasswordMismatch =
		formData.password &&
		formData.confirmPassword &&
		formData.password !== formData.confirmPassword;

	const isFormValid =
		formData.email.trim() &&
		formData.password &&
		formData.confirmPassword &&
		!isPasswordMismatch &&
		allPasswordRequirementsMet &&
		formData.primerNombre.trim() &&
		formData.primerApellido.trim() &&
		formData.tipoDocumento &&
		formData.numeroDocumento.trim() &&
		formData.rol &&
		(formData.rol !== "ESTUDIANTE" || formData.subtipoEstudiante) &&
		formData.aceptoTerminos;

	const handleChange = (e) => {
		const { name, value, type, checked } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: type === "checkbox" ? checked : value,
			...(name === "rol" && value !== "ESTUDIANTE"
				? { subtipoEstudiante: "" }
				: {}),
		}));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setLoading(true);
		setError("");

		try {
			const payload = {
				email: formData.email.trim(),
				password: formData.password,
				primerNombre: formData.primerNombre.trim(),
				segundoNombre: formData.segundoNombre.trim() || null,
				primerApellido: formData.primerApellido.trim(),
				segundoApellido: formData.segundoApellido.trim() || null,
				tipoDocumento: formData.tipoDocumento,
				numeroDocumento: formData.numeroDocumento.trim(),
				rol: formData.rol,
				subtipoEstudiante:
					formData.rol === "ESTUDIANTE" ? formData.subtipoEstudiante : null,
				aceptoTerminos: formData.aceptoTerminos,
			};

			await registerWithEmail(payload);
			navigate("/dashboard");
		} catch (error) {
			const details = error.response?.data?.error?.details;
			if (details && typeof details === "object") {
				const message = Object.values(details).filter(Boolean).join(" ");
				if (message) {
					setError(message);
					return;
				}
			}
			if (error.response?.status === 409) {
				setError("El usuario ya existe. Inicia sesión.");
			} else if (error.response?.status === 400) {
				setError("Verifica los datos del formulario.");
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
			<div className="w-full mb-6 space-y-4">
				<div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
					<div>
						<label
							htmlFor="primerNombre"
							className="block text-sm font-medium text-gray-700 mb-1"
						>
							Primer nombre <span className="text-red-600 font-bold">*</span>
						</label>
						<input
							type="text"
							id="primerNombre"
							name="primerNombre"
							value={formData.primerNombre}
							onChange={handleChange}
							required
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Primer nombre"
						/>
					</div>
					<div>
						<label
							htmlFor="segundoNombre"
							className="block text-sm font-medium text-gray-700 mb-1"
						>
							Segundo nombre
						</label>
						<input
							type="text"
							id="segundoNombre"
							name="segundoNombre"
							value={formData.segundoNombre}
							onChange={handleChange}
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Segundo nombre (opcional)"
						/>
					</div>
				</div>
				<div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
					<div>
						<label
							htmlFor="primerApellido"
							className="block text-sm font-medium text-gray-700 mb-1"
						>
							Primer apellido <span className="text-red-600 font-bold">*</span>
						</label>
						<input
							type="text"
							id="primerApellido"
							name="primerApellido"
							value={formData.primerApellido}
							onChange={handleChange}
							required
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Primer apellido"
						/>
					</div>
					<div>
						<label
							htmlFor="segundoApellido"
							className="block text-sm font-medium text-gray-700 mb-1"
						>
							Segundo apellido
						</label>
						<input
							type="text"
							id="segundoApellido"
							name="segundoApellido"
							value={formData.segundoApellido}
							onChange={handleChange}
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Segundo apellido (opcional)"
						/>
					</div>
				</div>

				<label
					htmlFor="email"
					className="block text-sm font-medium text-gray-700 mb-1"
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
					className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
					placeholder="tu-email@gmail.com"
				/>

				<div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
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
								onFocus={() => setPasswordFocused(true)}
								onBlur={() => setPasswordFocused(false)}
								required
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
								placeholder="Tu contrasena"
							/>
							<button
								type="button"
								className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-blue-500"
								onClick={() => setShowPassword(!showPassword)}
							>
								{showPassword ? "Ocultar" : "Mostrar"}
							</button>
						</div>
						{(passwordFocused || formData.password) && (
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
							className="block text-sm font-medium text-gray-700 mb-1"
						>
							Confirmar contraseña{" "}
							<span className="text-red-600 font-bold">*</span>
						</label>
						<input
							type={showPassword ? "text" : "password"}
							id="confirmPassword"
							name="confirmPassword"
							value={formData.confirmPassword}
							onChange={handleChange}
							required
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Confirma tu contraseña"
						/>
					</div>
				</div>

				<div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
					<div>
						<label
							htmlFor="tipoDocumento"
							className="block text-sm font-medium text-gray-700 mb-1"
						>
							Tipo de documento{" "}
							<span className="text-red-600 font-bold">*</span>
						</label>
						<select
							id="tipoDocumento"
							name="tipoDocumento"
							value={formData.tipoDocumento}
							onChange={handleChange}
							required
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
						>
							<option value="">Selecciona</option>
							{DOCUMENT_TYPES.map((type) => (
								<option key={type.value} value={type.value}>
									{type.label}
								</option>
							))}
						</select>
					</div>
					<div>
						<label
							htmlFor="numeroDocumento"
							className="block text-sm font-medium text-gray-700 mb-1"
						>
							Número de documento{" "}
							<span className="text-red-600 font-bold">*</span>
						</label>
						<input
							type="text"
							id="numeroDocumento"
							name="numeroDocumento"
							value={formData.numeroDocumento}
							onChange={handleChange}
							required
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Documento"
						/>
					</div>
				</div>

				<div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
					<div>
						<label
							htmlFor="rol"
							className="block text-sm font-medium text-gray-700 mb-1"
						>
							Rol <span className="text-red-600 font-bold">*</span>
						</label>
						<select
							id="rol"
							name="rol"
							value={formData.rol}
							onChange={handleChange}
							required
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
						>
							<option value="">Selecciona</option>
							{ROLES.map((role) => (
								<option key={role.value} value={role.value}>
									{role.label}
								</option>
							))}
						</select>
					</div>

					{formData.rol === "ESTUDIANTE" && (
						<div>
							<label
								htmlFor="subtipoEstudiante"
								className="block text-sm font-medium text-gray-700 mb-1"
							>
								Tipo de estudiante{" "}
								<span className="text-red-600 font-bold">*</span>
							</label>
							<select
								id="subtipoEstudiante"
								name="subtipoEstudiante"
								value={formData.subtipoEstudiante}
								onChange={handleChange}
								required
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
							>
								<option value="">Selecciona</option>
								{STUDENT_TYPES.map((type) => (
									<option key={type.value} value={type.value}>
										{type.label}
									</option>
								))}
							</select>
						</div>
					)}
				</div>

				<div className="w-full flex items-start gap-3">
					<input
						type="checkbox"
						id="aceptoTerminos"
						name="aceptoTerminos"
						checked={formData.aceptoTerminos}
						onChange={handleChange}
						required
						className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
					/>
					<label htmlFor="aceptoTerminos" className="text-sm text-gray-700">
						Acepto los terminos y condiciones.
					</label>
				</div>
			</div>

			{isPasswordMismatch && (
				<div className="text-sm mb-5 font-extralight text-red-600 text-center bg-red-50 p-3 rounded-md border border-red-200">
					Las contraseñas no coinciden. Por favor verifica.
				</div>
			)}

			{!isFormValid && (
				<div className="text-sm mb-5 font-extralight text-red-600 text-center bg-red-50 p-3 rounded-md border border-red-200">
					Por favor completa todos los campos requeridos.
				</div>
			)}

			<button
				type="submit"
				disabled={loading || !isFormValid}
				className="w-[85%] mb-3 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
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

			{error && (
				<div className="text-sm text-red-600 text-center bg-red-50 p-3 rounded-md border border-red-200">
					{error}
				</div>
			)}
		</form>
	);
};
