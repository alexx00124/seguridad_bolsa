import { useTheme } from "../../../../hooks/useTheme.jsx";

export const ProfessionalInfoSection = ({
	formData,
	handleChange,
	handleInvalid,
	clearCustomValidity,
	isEditing,
	handleReferenceChange,
	addReference,
	removeReference,
}) => {
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();
	const references = Array.isArray(formData.referenciasLaborales)
		? formData.referenciasLaborales
		: [];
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
		<div className="space-y-6">
			{/* Información de Contacto Profesional */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div>
					<FieldLabel text="Nombre Completo" htmlFor="fullName" />
					<input
						type="text"
						id="fullName"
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
					<FieldLabel text="Teléfono Móvil" htmlFor="phone" required />
					<input
						type="tel"
						id="phone"
						name="phone"
						value={formData.phone}
						onChange={handleChange}
						onInvalid={handleInvalid("phone")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						required
						pattern="^\d{10}$"
						minLength="10"
						maxLength="10"
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="3001234567"
					/>
				</div>

				<div className="md:col-span-2">
					<FieldLabel text="Portafolio Web" htmlFor="portfolio" />
					<input
						type="url"
						id="portfolio"
						name="portfolio"
						value={formData.portfolio}
						onChange={handleChange}
						onInvalid={handleInvalid("portfolio")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						maxLength="200"
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="https://linkedin.com/in/tuusuario"
					/>
					<p className={`mt-1 text-xs ${theme.textSecondary}`}>
						Si no tienes portafolio, deja este campo vacío o usa tu perfil de
						LinkedIn.
					</p>
				</div>
			</div>

			{/* Información Profesional */}
			<div className="space-y-6">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div>
						<FieldLabel text="Título Profesional" htmlFor="tituloProfesional" />
						<input
							type="text"
							id="tituloProfesional"
							name="tituloProfesional"
							value={formData.tituloProfesional}
							onChange={handleChange}
							onInvalid={handleInvalid("tituloProfesional")}
							onInput={clearCustomValidity}
							disabled={!isEditing}
							required
							minLength={2}
							maxLength={100}
							className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
							placeholder="Si no tienes título profesional, puedes poner tu área de interés"
						/>
					</div>
					<div>
						<FieldLabel text="Años de Experiencia" htmlFor="aniosExperiencia" />
						<input
							type="text"
							id="aniosExperiencia"
							name="aniosExperiencia"
							value={formData.aniosExperiencia}
							onChange={handleChange}
							onInvalid={handleInvalid("aniosExperiencia")}
							onInput={clearCustomValidity}
							disabled={!isEditing}
							maxLength={2}
							className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
							placeholder="0"
						/>
					</div>
					<div className="md:col-span-2">
						<FieldLabel text="Nivel Educativo" htmlFor="nivelEducativo" />
						<input
							type="text"
							id="nivelEducativo"
							name="nivelEducativo"
							value={formData.nivelEducativo}
							onChange={handleChange}
							onInvalid={handleInvalid("nivelEducativo")}
							onInput={clearCustomValidity}
							disabled={!isEditing}
							maxLength={100}
							className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
							placeholder="Ej: Profesional, Técnico, Tecnólogo"
						/>
					</div>
				</div>

				<div className="space-y-4">
					{references.map((ref, index) => (
						<div
							key={ref.id || `ref-${index}`}
							className="grid grid-cols-1 md:grid-cols-3 gap-4"
						>
							<div>
								<FieldLabel
									text={`Nombre de Referencia ${index + 1}`}
									htmlFor={`referenciaNombre-${index}`}
									required
								/>
								<input
									type="text"
									id={`referenciaNombre-${index}`}
									name="referenciaNombre"
									value={ref.nombre}
									onChange={(event) =>
										handleReferenceChange?.(index, "nombre", event.target.value)
									}
									onInvalid={handleInvalid("referenciaNombre")}
									onInput={clearCustomValidity}
									disabled={!isEditing}
									required
									minLength={3}
									maxLength={50}
									className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
									placeholder="Juan"
								/>
							</div>
							<div>
								<FieldLabel
									text={`Apellido de Referencia ${index + 1}`}
									htmlFor={`referenciaApellido-${index}`}
									required
								/>
								<input
									type="text"
									id={`referenciaApellido-${index}`}
									name="referenciaApellido"
									value={ref.apellido}
									onChange={(event) =>
										handleReferenceChange?.(
											index,
											"apellido",
											event.target.value,
										)
									}
									onInvalid={handleInvalid("referenciaApellido")}
									onInput={clearCustomValidity}
									disabled={!isEditing}
									required
									minLength={3}
									maxLength={50}
									className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
									placeholder="Perez"
								/>
							</div>
							<div>
								<FieldLabel
									text={`Teléfono de Referencia ${index + 1}`}
									htmlFor={`referenciaTelefono-${index}`}
									required
								/>
								<input
									type="tel"
									id={`referenciaTelefono-${index}`}
									name="referenciaTelefono"
									value={ref.telefono}
									onChange={(event) =>
										handleReferenceChange?.(
											index,
											"telefono",
											event.target.value,
										)
									}
									onInvalid={handleInvalid("referenciaTelefono")}
									onInput={clearCustomValidity}
									disabled={!isEditing}
									required
									pattern="^\d{10}$"
									minLength={10}
									maxLength={10}
									className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
									placeholder="3016222125"
								/>
							</div>
							<div className="md:col-span-3 flex items-center justify-between">
								<p className={`text-xs ${theme.textSecondary}`}>
									Agrega al menos una referencia laboral.
								</p>
								{references.length > 1 && (
									<button
										type="button"
										onClick={() => removeReference?.(index)}
										className={`text-xs font-medium ${isDark ? "text-red-300" : "text-red-600"}`}
										disabled={!isEditing}
									>
										Eliminar
									</button>
								)}
							</div>
						</div>
					))}
					<button
						type="button"
						onClick={() => addReference?.()}
						className={`w-full md:w-auto px-4 py-2 text-sm font-medium rounded-lg border ${isDark ? "border-gray-600 text-gray-200 hover:bg-gray-800" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
						disabled={!isEditing}
					>
						+ Agregar otra referencia
					</button>
				</div>

				<div>
					<FieldLabel text="Acerca de mí" htmlFor="professionalProfile" />
					<textarea
						id="professionalProfile"
						name="professionalProfile"
						value={formData.professionalProfile}
						onChange={handleChange}
						onInvalid={handleInvalid("professionalProfile")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						required
						minLength={50}
						maxLength={1000}
						rows={4}
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 resize-vertical ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="Cuenta brevemente quién eres, tu enfoque profesional y objetivos..."
					/>
				</div>

				<div>
					<FieldLabel
						text="Habilidades Técnicas"
						htmlFor="technicalSkills"
						required
					/>
					<textarea
						id="technicalSkills"
						name="technicalSkills"
						value={formData.technicalSkills}
						onChange={handleChange}
						onInvalid={handleInvalid("technicalSkills")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						required
						minLength={10}
						maxLength={500}
						rows={3}
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 resize-vertical ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="Lenguajes de programación, frameworks, herramientas..."
					/>
				</div>

				<div>
					<FieldLabel text="Habilidades Blandas" htmlFor="softSkills" />
					<textarea
						id="softSkills"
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
					<FieldLabel text="Experiencia Laboral" htmlFor="experiences" />
					<textarea
						id="experiences"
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
					<FieldLabel text="Educación y Formación" htmlFor="educations" />
					<textarea
						id="educations"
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
					<p className={`mt-1 text-xs ${theme.textSecondary}`}>
						Completa al menos experiencia o educación para guardar.
					</p>
				</div>

				<div>
					<FieldLabel text="Certificaciones" htmlFor="certificaciones" />
					<textarea
						id="certificaciones"
						name="certificaciones"
						value={formData.certificaciones}
						onChange={handleChange}
						onInvalid={handleInvalid("certificaciones")}
						onInput={clearCustomValidity}
						disabled={!isEditing}
						maxLength={1000}
						rows={3}
						className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 resize-vertical ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
						placeholder="Ej: Scrum Master, AWS, cursos adicionales..."
					/>
					<p
						className={`mt-1 text-xs ${theme.textSecondary} border-0 no-underline`}
					>
						Si no tienes certificaciones, puedes dejar este campo en blanco.
					</p>
				</div>

				<div>
					<FieldLabel text="Proyectos Destacados" htmlFor="projects" />
					<textarea
						id="projects"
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
					<p
						className={`mt-1 text-xs ${theme.textSecondary} border-0 no-underline`}
					>
						Si no tienes proyectos destacados, puedes dejar este campo en
						blanco.
					</p>
				</div>
			</div>
		</div>
	);
};
