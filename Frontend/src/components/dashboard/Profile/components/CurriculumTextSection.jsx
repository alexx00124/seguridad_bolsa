import { useState, useEffect } from "react";
import { useTheme } from "../../../../hooks/useTheme.jsx";
import {
	useFormValidation,
	ValidationMessage,
} from "../validations/validations.jsx";
import { useCurriculumText } from "../hooks/useCurriculumText.js";
import { useCurriculum } from "../hooks/useCurriculum.js";
import { PersonalInfoSection } from "./PersonalInfoSection.jsx";
import { ProfessionalInfoSection } from "./ProfessionalInfoSection.jsx";
import { AIActionsSection } from "./AIActionsSection.jsx";
import { CVAnalysisPanel } from "./CVAnalysisPanel.jsx";
import { useCVAnalysis } from "../hooks/useCVAnalysis.js";

const buildEmptyReference = () => ({ nombre: "", apellido: "", telefono: "" });

const normalizeReferences = (references) => {
	if (!Array.isArray(references) || references.length === 0) {
		return [buildEmptyReference()];
	}

	const sanitized = references
		.map((reference) => ({
			nombre: reference?.nombre || "",
			apellido: reference?.apellido || "",
			telefono: reference?.telefono || "",
		}))
		.filter(
			(reference) =>
				reference.nombre || reference.apellido || reference.telefono,
		);

	return sanitized.length > 0 ? sanitized : [buildEmptyReference()];
};

export const CurriculumTextSection = () => {
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();
	const { message, type, isVisible, showError, showSuccess, clear } =
		useFormValidation();
	const {
		curriculum,
		loading,
		error,
		saving,
		saveOrUpdateCurriculum,
		deleteCurriculum,
		refreshCurriculum,
		hasCurriculum,
	} = useCurriculumText();

	// Hook para verificar si hay PDF subido
	const { curriculumUrl } = useCurriculum();
	const hasPDF = curriculumUrl;

	const [analysisSource, setAnalysisSource] = useState("internal");

	const [formData, setFormData] = useState({
		primerNombre: "",
		segundoNombre: "",
		primerApellido: "",
		segundoApellido: "",
		tipoDocumento: "CC",
		numeroDocumento: "",
		correoElectronico: "",
		fullName: "",
		phone: "",
		portfolio: "",
		tituloProfesional: "",
		aniosExperiencia: "",
		nivelEducativo: "",
		professionalProfile: "",
		technicalSkills: "",
		softSkills: "",
		experiences: "",
		educations: "",
		certificaciones: "",
		projects: "",
		referenciasLaborales: [buildEmptyReference()],
	});

	// Alertas nativas (burbujas) con mensajes en español
	const getLabel = (field) => {
		switch (field) {
			case "primerNombre":
				return "Primer nombre";
			case "segundoNombre":
				return "Segundo nombre";
			case "primerApellido":
				return "Primer apellido";
			case "segundoApellido":
				return "Segundo apellido";
			case "tipoDocumento":
				return "Tipo de documento";
			case "numeroDocumento":
				return "Número de documento";
			case "correoElectronico":
				return "Correo electrónico";
			case "fullName":
				return "Nombre completo";
			case "phone":
				return "Teléfono móvil";
			case "portfolio":
				return "Portafolio web";
			case "professionalProfile":
				return "Perfil profesional";
			case "technicalSkills":
				return "Habilidades técnicas";
			case "softSkills":
				return "Habilidades blandas";
			case "experiences":
				return "Experiencia laboral";
			case "educations":
				return "Educación y formación";
			case "projects":
				return "Proyectos destacados";
			default:
				return "Campo";
		}
	};

	const handleInvalid = (field) => (e) => {
		const v = e.target.validity;
		const label = getLabel(field);
		let msg = "";
		if (v.valueMissing) {
			msg = `${label} es requerido.`;
		} else if (v.tooShort) {
			if (field === "numeroDocumento") {
				msg = "Debe tener al menos 6 dígitos.";
			} else if (field === "professionalProfile") {
				msg = "Debe tener al menos 50 caracteres.";
			} else if (field === "experiences" || field === "projects") {
				msg = "Debe tener al menos 20 caracteres.";
			} else if (
				field === "technicalSkills" ||
				field === "softSkills" ||
				field === "educations"
			) {
				msg = "Debe tener al menos 10 caracteres.";
			} else if (field === "fullName") {
				msg = "Debe tener al menos 5 caracteres.";
			} else {
				msg = "Debe tener al menos 2 caracteres.";
			}
		} else if (v.tooLong) {
			if (field === "numeroDocumento") {
				msg = "Debe tener máximo 15 dígitos.";
			} else if (field === "correoElectronico") {
				msg = "Debe tener máximo 100 caracteres.";
			} else if (field === "portfolio") {
				msg = "Debe tener máximo 200 caracteres.";
			} else if (field === "fullName") {
				msg = "Debe tener máximo 80 caracteres.";
			} else if (field === "professionalProfile" || field === "educations") {
				msg = "Debe tener máximo 1000 caracteres.";
			} else if (field === "projects") {
				msg = "Debe tener máximo 1500 caracteres.";
			} else if (field === "experiences") {
				msg = "Debe tener máximo 2000 caracteres.";
			} else if (field === "technicalSkills") {
				msg = "Debe tener máximo 500 caracteres.";
			} else if (field === "softSkills") {
				msg = "Debe tener máximo 300 caracteres.";
			} else {
				msg = "Debe tener máximo 30 caracteres.";
			}
		} else if (v.patternMismatch) {
			if (field === "numeroDocumento") {
				msg = "Solo números (0-9).";
			} else if (field === "phone") {
				msg = "Debe ser un móvil colombiano (ej: 3001234567).";
			} else if (field === "portfolio") {
				msg = "Debe ser una URL válida (http:// o https://).";
			} else if (field === "correoElectronico") {
				msg = "Debe ser un correo electrónico válido.";
			} else {
				msg = "Solo letras, espacios y acentos.";
			}
		} else if (v.typeMismatch) {
			if (field === "correoElectronico") {
				msg = "Debe ser un correo electrónico válido.";
			} else if (field === "portfolio") {
				msg = "Debe ser una URL válida.";
			} else {
				msg = "Formato inválido.";
			}
		} else {
			msg = "Revisa este campo.";
		}
		e.target.setCustomValidity(msg);
	};

	const clearCustomValidity = (e) => {
		e.target.setCustomValidity("");
	};

	const [isEditing, setIsEditing] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const {
		analysis,
		latest,
		history,
		historyPagination,
		limits,
		isAnalyzing,
		error: analysisError,
		setError: setAnalysisError,
		fetchLatestAnalysis,
		fetchHistory,
		requestAnalysis,
		rerunAnalysis,
	} = useCVAnalysis();

	useEffect(() => {
		if (analysisSource === "pdf" && !hasPDF) {
			setAnalysisSource("internal");
		}
	}, [analysisSource, hasPDF]);

	useEffect(() => {
		fetchLatestAnalysis(analysisSource);
		fetchHistory({ source: analysisSource, page: 1, limit: 5 });
	}, [analysisSource, fetchHistory, fetchLatestAnalysis]);

	// Actualizar formData cuando cambie el curriculum
	useEffect(() => {
		if (curriculum) {
			setFormData({
				primerNombre: curriculum.primerNombre || "",
				segundoNombre: curriculum.segundoNombre || "",
				primerApellido: curriculum.primerApellido || "",
				segundoApellido: curriculum.segundoApellido || "",
				tipoDocumento: curriculum.tipoDocumento || "CC",
				numeroDocumento: curriculum.numeroDocumento || "",
				correoElectronico: curriculum.correoElectronico || "",
				fullName: curriculum.fullName || "",
				phone: curriculum.phone || "",
				portfolio: curriculum.portfolio || "",
				tituloProfesional: curriculum.tituloProfesional || "",
				aniosExperiencia:
					curriculum.aniosExperiencia === null ||
					curriculum.aniosExperiencia === undefined
						? ""
						: String(curriculum.aniosExperiencia),
				nivelEducativo: curriculum.nivelEducativo || "",
				professionalProfile: curriculum.professionalProfile || "",
				technicalSkills: curriculum.technicalSkills || "",
				softSkills: curriculum.softSkills || "",
				experiences: curriculum.experiences || "",
				educations: curriculum.educations || "",
				certificaciones: curriculum.certificaciones || "",
				projects: curriculum.projects || "",
				referenciasLaborales: normalizeReferences(
					curriculum.referenciasLaborales,
				),
			});
		} else {
			// Limpiar el formulario cuando no hay curriculum
			setFormData({
				primerNombre: "",
				segundoNombre: "",
				primerApellido: "",
				segundoApellido: "",
				tipoDocumento: "CC",
				numeroDocumento: "",
				correoElectronico: "",
				fullName: "",
				phone: "",
				portfolio: "",
				tituloProfesional: "",
				aniosExperiencia: "",
				nivelEducativo: "",
				professionalProfile: "",
				technicalSkills: "",
				softSkills: "",
				experiences: "",
				educations: "",
				certificaciones: "",
				projects: "",
				referenciasLaborales: [buildEmptyReference()],
			});
		}
	}, [curriculum]);

	const handleChange = (e) => {
		const { name, value } = e.target;
		let newValue = value;

		// Trim automático en nombres y documento
		if (
			[
				"primerNombre",
				"segundoNombre",
				"primerApellido",
				"segundoApellido",
			].includes(name)
		) {
			newValue = value.replace(/^\s+|\s+$/g, "");
		}
		if (name === "numeroDocumento") {
			// Solo números y trim automático
			newValue = value.replace(/\D+/g, "").slice(0, 15);
		}
		if (name === "phone") {
			// Solo números y máximo 10 dígitos
			newValue = value.replace(/\D+/g, "").slice(0, 10);
		}
		if (name === "aniosExperiencia") {
			newValue = value.replace(/\D+/g, "").slice(0, 2);
		}

		setFormData({
			...formData,
			[name]: newValue,
		});
	};

	const handleReferenceChange = (index, field, value) => {
		setFormData((prev) => {
			const references = Array.isArray(prev.referenciasLaborales)
				? [...prev.referenciasLaborales]
				: [buildEmptyReference()];
			if (!references[index]) {
				references[index] = buildEmptyReference();
			}
			const normalizedValue =
				field === "telefono" ? value.replace(/\D+/g, "").slice(0, 10) : value;
			references[index] = {
				...references[index],
				[field]: normalizedValue,
			};
			return {
				...prev,
				referenciasLaborales: references,
			};
		});
	};

	const addReference = () => {
		setFormData((prev) => ({
			...prev,
			referenciasLaborales: [
				...(Array.isArray(prev.referenciasLaborales)
					? prev.referenciasLaborales
					: [buildEmptyReference()]),
				buildEmptyReference(),
			],
		}));
	};

	const removeReference = (index) => {
		setFormData((prev) => {
			const references = Array.isArray(prev.referenciasLaborales)
				? prev.referenciasLaborales.filter((_reference, idx) => idx !== index)
				: [];
			return {
				...prev,
				referenciasLaborales:
					references.length > 0 ? references : [buildEmptyReference()],
			};
		});
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsSubmitting(true);
		clear();

		try {
			const result = await saveOrUpdateCurriculum(formData);
			if (result.success) {
				showSuccess(
					hasCurriculum
						? "Curriculum actualizado exitosamente"
						: "Curriculum creado exitosamente",
				);
				setIsEditing(false);
			} else {
				showError(result.error || "Error al guardar el curriculum");
			}
		} catch (_err) {
			showError("Error inesperado al guardar el curriculum");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleDelete = async () => {
		if (
			!window.confirm(
				"¿Estás seguro de que deseas eliminar tu curriculum? Esta acción no se puede deshacer.",
			)
		) {
			return;
		}

		setIsSubmitting(true);
		clear();

		try {
			const result = await deleteCurriculum();
			if (result.success) {
				showSuccess("Curriculum eliminado exitosamente");
				setIsEditing(false);
			} else {
				showError(result.error || "Error al eliminar el curriculum");
			}
		} catch (_err) {
			showError("Error inesperado al eliminar el curriculum");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleRefresh = () => {
		refreshCurriculum();
		fetchLatestAnalysis(analysisSource);
		fetchHistory({ source: analysisSource, page: 1, limit: 5 });
		showSuccess("Información del currículum actualizada.");
	};

	const handleAnalyze = async () => {
		clear();
		setAnalysisError(null);
		const result = await requestAnalysis({ source: analysisSource });
		if (!result.success) {
			showError(result.error || "No fue posible iniciar el analisis.");
			return;
		}
		showSuccess("Analisis iniciado. Te mostraremos el resultado al finalizar.");
	};

	const handleRerunAnalysis = async () => {
		clear();
		setAnalysisError(null);
		const result = await rerunAnalysis({
			analysisId: latest?.analysisId,
			source: analysisSource,
		});
		if (!result.success) {
			showError(result.error || "No fue posible re-ejecutar el analisis.");
			return;
		}
		showSuccess("Reanalisis iniciado correctamente.");
	};

	const resolveFormFieldBySection = (section) => {
		switch (section) {
			case "professionalProfile":
				return "professionalProfile";
			case "education":
				return "educations";
			case "experience":
				return "experiences";
			case "technicalSkills":
				return "technicalSkills";
			case "certifications":
				return "certificaciones";
			default:
				return null;
		}
	};

	const handleApplyRecommendation = (
		section,
		suggestedText,
		mode = "replace",
	) => {
		const field = resolveFormFieldBySection(section);
		if (!field || !suggestedText) {
			return;
		}
		setFormData((previous) => {
			const currentValue = String(previous[field] || "").trim();
			const nextValue =
				mode === "append" && currentValue
					? `${currentValue}\n${suggestedText}`
					: suggestedText;
			return {
				...previous,
				[field]: nextValue,
			};
		});
		setIsEditing(true);
		showSuccess(
			"Sugerencia aplicada al borrador local. Guarda manualmente para confirmar cambios.",
		);
	};

	const handleHistoryPageChange = (nextPage) => {
		fetchHistory({ source: analysisSource, page: nextPage, limit: 5 });
	};

	const handleCancel = () => {
		if (curriculum) {
			setFormData({
				primerNombre: curriculum.primerNombre || "",
				segundoNombre: curriculum.segundoNombre || "",
				primerApellido: curriculum.primerApellido || "",
				segundoApellido: curriculum.segundoApellido || "",
				tipoDocumento: curriculum.tipoDocumento || "CC",
				numeroDocumento: curriculum.numeroDocumento || "",
				correoElectronico: curriculum.correoElectronico || "",
				fullName: curriculum.fullName || "",
				phone: curriculum.phone || "",
				portfolio: curriculum.portfolio || "",
				tituloProfesional: curriculum.tituloProfesional || "",
				aniosExperiencia:
					curriculum.aniosExperiencia === null ||
					curriculum.aniosExperiencia === undefined
						? ""
						: String(curriculum.aniosExperiencia),
				nivelEducativo: curriculum.nivelEducativo || "",
				professionalProfile: curriculum.professionalProfile || "",
				technicalSkills: curriculum.technicalSkills || "",
				softSkills: curriculum.softSkills || "",
				experiences: curriculum.experiences || "",
				educations: curriculum.educations || "",
				certificaciones: curriculum.certificaciones || "",
				projects: curriculum.projects || "",
				referenciasLaborales: normalizeReferences(
					curriculum.referenciasLaborales,
				),
			});
		}
		setIsEditing(false);
		clear();
	};

	if (loading) {
		return (
			<div className="flex justify-center items-center py-12">
				<div
					className={`animate-spin rounded-full h-8 w-8 border-b-2 ${theme.accentBorder}`}
				></div>
				<span className={`ml-3 ${theme.textSecondary}`}>
					Cargando curriculum...
				</span>
			</div>
		);
	}

	if (error) {
		return (
			<div
				className={`${isDark ? "bg-red-900/20" : "bg-red-50"} border ${isDark ? "border-red-800" : "border-red-200"} rounded-lg p-4`}
			>
				<div className="flex items-center">
					<svg
						className="w-5 h-5 text-red-500 mr-2"
						fill="currentColor"
						viewBox="0 0 20 20"
					>
						<title>Error</title>
						<path
							fillRule="evenodd"
							d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
							clipRule="evenodd"
						/>
					</svg>
					<span className="text-red-700 dark:text-red-300">{error}</span>
				</div>
				<button
					type="button"
					onClick={refreshCurriculum}
					className="mt-3 text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 underline"
				>
					Intentar de nuevo
				</button>
			</div>
		);
	}

	return (
		<div
			className={`${isDark ? "bg-gray-800" : "bg-white"} shadow-lg rounded-lg p-8 border ${theme.border}`}
		>
			<div className="flex justify-between items-center mb-8">
				<div>
					<h2 className={`text-xl font-semibold ${theme.text}`}>
						Curriculum Escrito
					</h2>
					<p className={`${theme.textSecondary} mt-1`}>
						Gestiona tu información profesional completa
					</p>
				</div>
				{isEditing ? (
					<button
						type="button"
						onClick={handleCancel}
						className={`px-6 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 ${theme.buttonSecondary}`}
						disabled={isSubmitting}
					>
						<span className="flex items-center">
							<svg
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<title>Cancelar</title>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M6 18L18 6M6 6l12 12"
								/>
							</svg>
							Cancelar
						</span>
					</button>
				) : null}
			</div>

			<ValidationMessage
				message={message}
				type={type}
				isVisible={isVisible}
				onClose={clear}
			/>

			<CVAnalysisPanel
				analysis={analysis}
				latest={latest}
				history={history}
				historyPagination={historyPagination}
				error={analysisError}
				isAnalyzing={isAnalyzing}
				onApplyRecommendation={handleApplyRecommendation}
				onHistoryPageChange={handleHistoryPageChange}
			/>

			{limits && (
				<p className={`text-xs mt-2 ${theme.textSecondary}`}>
					Analisis hoy: {limits.used}/{limits.dailyLimit}. Disponibles:{" "}
					{limits.remaining}.
				</p>
			)}

			<form onSubmit={handleSubmit} className="space-y-6">
				{/* Información Personal */}
				<PersonalInfoSection
					formData={formData}
					handleChange={handleChange}
					handleInvalid={handleInvalid}
					clearCustomValidity={clearCustomValidity}
					isEditing={isEditing}
					theme={theme}
					isDark={isDark}
				/>

				{/* Información Profesional */}
				<ProfessionalInfoSection
					formData={formData}
					handleChange={handleChange}
					handleInvalid={handleInvalid}
					clearCustomValidity={clearCustomValidity}
					isEditing={isEditing}
					handleReferenceChange={handleReferenceChange}
					addReference={addReference}
					removeReference={removeReference}
					theme={theme}
					isDark={isDark}
				/>
			</form>

			{/* Sección de Acciones de IA */}
			<AIActionsSection
				isEditing={isEditing}
				hasPDF={hasPDF}
				analysisSource={analysisSource}
				setAnalysisSource={setAnalysisSource}
				isAnalyzing={isAnalyzing}
				hasAnalysis={Boolean(latest?.analysisId)}
				isSubmitting={isSubmitting}
				saving={saving}
				hasCurriculum={hasCurriculum}
				handleAnalyze={handleAnalyze}
				handleRerunAnalysis={handleRerunAnalysis}
				handleDelete={handleDelete}
				handleSubmit={handleSubmit}
				setIsEditing={setIsEditing}
				handleRefresh={handleRefresh}
			/>
		</div>
	);
};

export default CurriculumTextSection;
