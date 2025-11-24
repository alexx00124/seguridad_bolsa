import React from "react";
import { useTheme } from "../../../../hooks/useTheme.jsx";

export const ProfessionalInfoSection = ({
	formData,
	handleChange,
	handleInvalid,
	clearCustomValidity,
	isEditing,
}) => {
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();

	return (
		<div className="space-y-6">
			{/* Información de Contacto Profesional */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div>
					<label className={`block text-sm font-medium ${theme.text} mb-2`}>
						Nombre Completo
					</label>
					<input
						type="text"
						name="fullName"
						value={formData.fullName}
						onChange={handleChange}
						onInvalid={handleInvalid("fullName")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						minLength="5"
						maxLength="100"
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="Tu nombre completo"
					/>
				</div>

				<div>
					<label className={`block text-sm font-medium ${theme.text} mb-2`}>
						Teléfono Móvil
					</label>
					<input
						type="tel"
						name="phone"
						value={formData.phone}
						onChange={handleChange}
						onInvalid={handleInvalid("phone")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						pattern="^\d{10}$"
						minLength="10"
						maxLength="10"
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="3001234567"
					/>
				</div>

				<div className="md:col-span-2">
					<label className={`block text-sm font-medium ${theme.text} mb-2`}>
						Portafolio Web
					</label>
					<input
						type="url"
						name="portfolio"
						value={formData.portfolio}
						onChange={handleChange}
						onInvalid={handleInvalid("portfolio")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						maxLength="200"
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="https://miportafolio.com"
					/>
				</div>
			</div>

			{/* Información Profesional */}
			<div className="space-y-6">
				<div>
					<label className={`block text-sm font-medium ${theme.text} mb-2`}>
						Perfil Profesional
					</label>
					<textarea
						name="professionalProfile"
						value={formData.professionalProfile}
						onChange={handleChange}
						onInvalid={handleInvalid("professionalProfile")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						minLength={50}
						maxLength={1000}
						rows={4}
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 resize-vertical ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="Describe tu perfil profesional, experiencia y objetivos..."
					/>
				</div>

				<div>
					<label className={`block text-sm font-medium ${theme.text} mb-2`}>
						Habilidades Técnicas
					</label>
					<textarea
						name="technicalSkills"
						value={formData.technicalSkills}
						onChange={handleChange}
						onInvalid={handleInvalid("technicalSkills")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						minLength={10}
						maxLength={500}
						rows={3}
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 resize-vertical ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="Lenguajes de programación, frameworks, herramientas..."
					/>
				</div>

				<div>
					<label className={`block text-sm font-medium ${theme.text} mb-2`}>
						Habilidades Blandas
					</label>
					<textarea
						name="softSkills"
						value={formData.softSkills}
						onChange={handleChange}
						onInvalid={handleInvalid("softSkills")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						minLength={10}
						maxLength={300}
						rows={3}
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 resize-vertical ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="Comunicación, liderazgo, trabajo en equipo..."
					/>
				</div>

				<div>
					<label className={`block text-sm font-medium ${theme.text} mb-2`}>
						Experiencia Laboral
					</label>
					<textarea
						name="experiences"
						value={formData.experiences}
						onChange={handleChange}
						onInvalid={handleInvalid("experiences")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						minLength={20}
						maxLength={2000}
						rows={5}
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 resize-vertical ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="Describe tu experiencia laboral, cargos, responsabilidades..."
					/>
				</div>

				<div>
					<label className={`block text-sm font-medium ${theme.text} mb-2`}>
						Educación y Formación
					</label>
					<textarea
						name="educations"
						value={formData.educations}
						onChange={handleChange}
						onInvalid={handleInvalid("educations")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						minLength={10}
						maxLength={1000}
						rows={4}
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 resize-vertical ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="Estudios, certificaciones, cursos..."
					/>
				</div>

				<div>
					<label className={`block text-sm font-medium ${theme.text} mb-2`}>
						Proyectos Destacados
					</label>
					<textarea
						name="projects"
						value={formData.projects}
						onChange={handleChange}
						onInvalid={handleInvalid("projects")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						minLength={10}
						maxLength={1500}
						rows={4}
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 resize-vertical ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="Describe tus proyectos más importantes..."
					/>
				</div>
			</div>
		</div>
	);
};
