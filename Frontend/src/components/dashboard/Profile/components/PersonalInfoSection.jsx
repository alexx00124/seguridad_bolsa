import React from "react";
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

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
			<div>
				<label className={`block text-sm font-medium ${theme.text} mb-2`}>
					Primer Nombre
				</label>
				<input
					type="text"
					id="primerNombre"
					name="primerNombre"
					value={formData.primerNombre}
					onChange={handleChange}
					onInvalid={handleInvalid("primerNombre")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					pattern="^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$"
					minLength="2"
					maxLength="30"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="Ingresa tu primer nombre"
				/>
			</div>

			<div>
				<label className={`block text-sm font-medium ${theme.text} mb-2`}>
					Segundo Nombre
				</label>
				<input
					type="text"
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
				<label className={`block text-sm font-medium ${theme.text} mb-2`}>
					Primer Apellido
				</label>
				<input
					type="text"
					name="primerApellido"
					value={formData.primerApellido}
					onChange={handleChange}
					onInvalid={handleInvalid("primerApellido")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					pattern="^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$"
					minLength="2"
					maxLength="30"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="Ingresa tu primer apellido"
				/>
			</div>

			<div>
				<label className={`block text-sm font-medium ${theme.text} mb-2`}>
					Segundo Apellido
				</label>
				<input
					type="text"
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
				<label className={`block text-sm font-medium ${theme.text} mb-2`}>
					Tipo de Documento
				</label>
				<select
					name="tipoDocumento"
					value={formData.tipoDocumento}
					onChange={handleChange}
					onInvalid={handleInvalid("tipoDocumento")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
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
				<label className={`block text-sm font-medium ${theme.text} mb-2`}>
					Número de Documento
				</label>
				<input
					type="text"
					name="numeroDocumento"
					value={formData.numeroDocumento}
					onChange={handleChange}
					onInvalid={handleInvalid("numeroDocumento")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					pattern="^\d{6,15}$"
					minLength="6"
					maxLength="15"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="Ingresa tu número de documento"
				/>
			</div>

			<div>
				<label className={`block text-sm font-medium ${theme.text} mb-2`}>
					Correo Electrónico
				</label>
				<input
					type="email"
					name="correoElectronico"
					value={formData.correoElectronico}
					onChange={handleChange}
					onInvalid={handleInvalid("correoElectronico")}
					onInput={clearCustomValidity}
					disabled={!isEditing}
					maxLength="100"
					className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
					placeholder="correo@ejemplo.com"
				/>
			</div>
		</div>
	);
};
