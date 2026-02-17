import { useTheme } from "../../../../hooks/useTheme.jsx";

export const PersonalInfoSection = ({
	formData,
	handleChange,
	handleInvalid,
	clearCustomValidity,
	isEditing,
}) => {
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();
	const FieldLabel = ({ text, htmlFor, required = false }) => (
		<label
			htmlFor={htmlFor}
			className={`relative block text-sm font-medium ${theme.text} mb-2`}
		>
			{text}
			{required && <span className="text-red-600 ml-1">*</span>}
		</label>
	);

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
			<div>
				<FieldLabel text="Primer Nombre" htmlFor="primerNombre" required />
				<input
					type="text"
					id="primerNombre"
					name="primerNombre"
					value={formData.primerNombre}
					onChange={handleChange}
					onInvalid={handleInvalid("primerNombre")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					required
					pattern="^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$"
					minLength="2"
					maxLength="30"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="Ingresa tu primer nombre"
				/>
			</div>

			<div>
				<FieldLabel text="Segundo Nombre" htmlFor="segundoNombre" />
				<input
					type="text"
					id="segundoNombre"
					name="segundoNombre"
					value={formData.segundoNombre}
					onChange={handleChange}
					onInvalid={handleInvalid("segundoNombre")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					pattern="^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$"
					minLength="2"
					maxLength="30"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="Ingresa tu segundo nombre (opcional)"
				/>
			</div>

			<div>
				<FieldLabel text="Primer Apellido" htmlFor="primerApellido" required />
				<input
					type="text"
					id="primerApellido"
					name="primerApellido"
					value={formData.primerApellido}
					onChange={handleChange}
					onInvalid={handleInvalid("primerApellido")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					required
					pattern="^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$"
					minLength="2"
					maxLength="30"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="Ingresa tu primer apellido"
				/>
			</div>

			<div>
				<FieldLabel text="Segundo Apellido" htmlFor="segundoApellido" />
				<input
					type="text"
					id="segundoApellido"
					name="segundoApellido"
					value={formData.segundoApellido}
					onChange={handleChange}
					onInvalid={handleInvalid("segundoApellido")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					pattern="^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$"
					minLength="2"
					maxLength="30"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="Ingresa tu segundo apellido (opcional)"
				/>
			</div>

			<div>
				<FieldLabel text="Tipo de Documento" htmlFor="tipoDocumento" required />
				<select
					id="tipoDocumento"
					name="tipoDocumento"
					value={formData.tipoDocumento}
					onChange={handleChange}
					onInvalid={handleInvalid("tipoDocumento")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					required
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
				>
					<option value="CC">Cédula de Ciudadanía</option>
					<option value="TI">Tarjeta de Identidad</option>
					<option value="CE">Cédula de Extranjería</option>
					<option value="PP">Pasaporte</option>
					<option value="PEP">Permiso Especial de Permanencia</option>
				</select>
			</div>

			<div>
				<FieldLabel
					text="Número de Documento"
					htmlFor="numeroDocumento"
					required
				/>
				<input
					type="text"
					id="numeroDocumento"
					name="numeroDocumento"
					value={formData.numeroDocumento}
					onChange={handleChange}
					onInvalid={handleInvalid("numeroDocumento")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					required
					pattern="^\d{6,15}$"
					minLength="6"
					maxLength="15"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="Ingresa tu número de documento"
				/>
			</div>

			<div>
				<FieldLabel
					text="Correo Electrónico"
					htmlFor="correoElectronico"
					required
				/>
				<input
					type="email"
					id="correoElectronico"
					name="correoElectronico"
					value={formData.correoElectronico}
					onChange={handleChange}
					onInvalid={handleInvalid("correoElectronico")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					required
					maxLength="100"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="correo@ejemplo.com"
				/>
			</div>

			<div>
				<FieldLabel text="País" htmlFor="pais" required />
				<input
					type="text"
					id="pais"
					name="pais"
					value={formData.pais}
					onChange={handleChange}
					onInvalid={handleInvalid("pais")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					required
					minLength="2"
					maxLength="60"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="Colombia"
				/>
			</div>

			<div>
				<FieldLabel text="Ciudad" htmlFor="ciudad" required />
				<input
					type="text"
					id="ciudad"
					name="ciudad"
					value={formData.ciudad}
					onChange={handleChange}
					onInvalid={handleInvalid("ciudad")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					required
					minLength="2"
					maxLength="60"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="Bogotá"
				/>
			</div>
		</div>
	);
};
