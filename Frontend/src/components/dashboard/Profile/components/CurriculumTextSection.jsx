import { useEffect, useRef, useState } from "react";
import { useTheme } from "../../../../hooks/useTheme.jsx";
import { useAuth } from "../../../../hooks/useAuth";
import {
	useFormValidation,
	ValidationMessage,
} from "../validations/validations.jsx";
import { useCurriculumText } from "../hooks/useCurriculumText.js";
import { useCurriculum } from "../hooks/useCurriculum.js";
import { aiService } from "../../../../services/api/ai.api.js";
import { PersonalInfoSection } from "./PersonalInfoSection.jsx";
import { ProfessionalInfoSection } from "./ProfessionalInfoSection.jsx";
import { AIActionsSection } from "./AIActionsSection.jsx";

const generateReferenceId = () => {
	if (globalThis.crypto?.randomUUID) {
		return globalThis.crypto.randomUUID();
	}
	return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const createReference = () => ({
	id: generateReferenceId(),
	nombre: "",
	apellido: "",
	telefono: "",
});

const normalizeReferences = (value) => {
	if (!value) {
		return [];
	}
	if (Array.isArray(value)) {
		return value.filter(Boolean).map((item) => ({
			id: item?.id || item?._id || generateReferenceId(),
			nombre: item?.nombre || "",
			apellido: item?.apellido || "",
			telefono: item?.telefono || "",
		}));
	}
	if (typeof value === "object") {
		return [
			{
				id: value?.id || value?._id || generateReferenceId(),
				nombre: value?.nombre || "",
				apellido: value?.apellido || "",
				telefono: value?.telefono || "",
			},
		];
	}
	return [];
};

export const CurriculumTextSection = () => {
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();
	const { user } = useAuth();
	const { message, type, isVisible, showError, showSuccess, clear } =
		useFormValidation();
	const {
		curriculum,
		loading,
		error,
		saving,
		saveOrUpdateCurriculum,
		deleteCurriculum,
		updateEstado,
		updateVisibilidad,
		refreshCurriculum,
		hasCurriculum,
	} = useCurriculumText();

	// Hook para verificar si hay PDF subido
	const { curriculumUrl } = useCurriculum();
	const hasPDF = curriculumUrl;

	// Estados para la funcionalidad de IA
	const [isProcessingAI, setIsProcessingAI] = useState(false);
	const [showConfirmDialog, setShowConfirmDialog] = useState(false);
	const formRef = useRef(null);

	const [formData, setFormData] = useState({
		primerNombre: "",
		segundoNombre: "",
		primerApellido: "",
		segundoApellido: "",
		tipoDocumento: "CC",
		numeroDocumento: "",
		correoElectronico: "",
		tituloProfesional: "",
		pais: "",
		ciudad: "",
		fullName: "",
		phone: "",
		portfolio: "",
		aniosExperiencia: "",
		nivelEducativo: "",
		professionalProfile: "",
		technicalSkills: "",
		softSkills: "",
		experiences: "",
		educations: "",
		certificaciones: "",
		projects: "",
		referenciasLaborales: [createReference()],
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
			case "tituloProfesional":
				return "Título profesional";
			case "pais":
				return "País";
			case "ciudad":
				return "Ciudad";
			case "fullName":
				return "Nombre completo";
			case "phone":
				return "Teléfono móvil";
			case "portfolio":
				return "Portafolio web";
			case "aniosExperiencia":
				return "Años de experiencia";
			case "nivelEducativo":
				return "Nivel educativo";
			case "professionalProfile":
				return "Acerca de mí";
			case "technicalSkills":
				return "Habilidades técnicas";
			case "softSkills":
				return "Habilidades blandas";
			case "experiences":
				return "Experiencia laboral";
			case "educations":
				return "Educación y formación";
			case "certificaciones":
				return "Certificaciones";
			case "projects":
				return "Proyectos destacados";
			case "referenciasLaborales":
				return "Referencias laborales";
			case "referenciaNombre":
				return "Nombre de referencia";
			case "referenciaApellido":
				return "Apellido de referencia";
			case "referenciaTelefono":
				return "Teléfono de referencia";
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
				msg = "Debe tener al menos 50 palabras.";
			} else if (field === "experiences" || field === "projects") {
				msg = "Debe tener al menos 20 caracteres.";
			} else if (field === "referenciaTelefono") {
				msg = "Debe tener 10 dígitos.";
			} else if (
				field === "referenciaNombre" ||
				field === "referenciaApellido"
			) {
				msg = "Debe tener al menos 3 caracteres.";
			} else if (
				field === "technicalSkills" ||
				field === "softSkills" ||
				field === "educations"
			) {
				msg = "Debe tener al menos 10 palabras.";
			} else if (field === "fullName") {
				msg = "Debe tener al menos 5 caracteres.";
			} else {
				msg = "Debe tener al menos 2 caracteres.";
			}
		} else if (v.tooLong) {
			if (field === "numeroDocumento") {
				msg = "Debe tener máximo 15 dígitos.";
			} else if (field === "aniosExperiencia") {
				msg = "Debe tener máximo 2 dígitos.";
			} else if (field === "correoElectronico") {
				msg = "Debe tener máximo 100 caracteres.";
			} else if (field === "tituloProfesional") {
				msg = "Debe tener máximo 100 caracteres.";
			} else if (field === "pais" || field === "ciudad") {
				msg = "Debe tener máximo 60 caracteres.";
			} else if (field === "nivelEducativo") {
				msg = "Debe tener máximo 100 caracteres.";
			} else if (field === "portfolio") {
				msg = "Debe tener máximo 200 caracteres.";
			} else if (field === "fullName") {
				msg = "Debe tener máximo 80 caracteres.";
			} else if (field === "professionalProfile" || field === "educations") {
				msg = "Debe tener máximo 1000 caracteres.";
			} else if (field === "referenciaTelefono") {
				msg = "Debe tener 10 dígitos.";
			} else if (
				field === "referenciaNombre" ||
				field === "referenciaApellido"
			) {
				msg = "Debe tener máximo 50 caracteres.";
			} else if (field === "certificaciones") {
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
			} else if (field === "referenciaTelefono") {
				msg = "Debe tener 10 dígitos numéricos.";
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
	const estadoActual = curriculum?.estado || "BORRADOR";
	const visibleEmpresas = Boolean(curriculum?.visibleEmpresas);

	// Actualizar formData cuando cambie el curriculum
	useEffect(() => {
		if (curriculum) {
			const referencias = normalizeReferences(curriculum.referenciasLaborales);
			setFormData({
				primerNombre: curriculum.primerNombre || "",
				segundoNombre: curriculum.segundoNombre || "",
				primerApellido: curriculum.primerApellido || "",
				segundoApellido: curriculum.segundoApellido || "",
				tipoDocumento: curriculum.tipoDocumento || "CC",
				numeroDocumento: curriculum.numeroDocumento || "",
				correoElectronico: curriculum.correoElectronico || "",
				tituloProfesional: curriculum.tituloProfesional || "",
				pais: curriculum.pais || "",
				ciudad: curriculum.ciudad || "",
				fullName: curriculum.fullName || "",
				phone: curriculum.phone || "",
				portfolio: curriculum.portfolio || "",
				aniosExperiencia:
					curriculum.aniosExperiencia !== null &&
					curriculum.aniosExperiencia !== undefined
						? String(curriculum.aniosExperiencia)
						: "",
				nivelEducativo: curriculum.nivelEducativo || "",
				professionalProfile: curriculum.professionalProfile || "",
				technicalSkills: curriculum.technicalSkills || "",
				softSkills: curriculum.softSkills || "",
				experiences: curriculum.experiences || "",
				educations: curriculum.educations || "",
				certificaciones: curriculum.certificaciones || "",
				projects: curriculum.projects || "",
				referenciasLaborales:
					referencias.length > 0 ? referencias : [createReference()],
			});
			return;
		}

		const primerNombre = user?.primerNombre || "";
		const segundoNombre = user?.segundoNombre || "";
		const primerApellido = user?.primerApellido || "";
		const segundoApellido = user?.segundoApellido || "";
		const tipoDocumento = user?.tipoDocumento || "CC";
		const numeroDocumento = user?.numeroDocumento || "";
		const correoElectronico = user?.email || "";

		setFormData({
			primerNombre,
			segundoNombre,
			primerApellido,
			segundoApellido,
			tipoDocumento,
			numeroDocumento,
			correoElectronico,
			tituloProfesional: "",
			pais: "",
			ciudad: "",
			fullName: "",
			phone: "",
			portfolio: "",
			aniosExperiencia: "",
			nivelEducativo: "",
			professionalProfile: "",
			technicalSkills: "",
			softSkills: "",
			experiences: "",
			educations: "",
			certificaciones: "",
			projects: "",
			referenciasLaborales: [createReference()],
		});
	}, [curriculum, user]);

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
				: [];
			const current = references[index] || createReference();
			let newValue = value;
			if (field === "telefono") {
				newValue = value.replace(/\D+/g, "").slice(0, 10);
			}
			references[index] = {
				...current,
				[field]: newValue,
			};
			return { ...prev, referenciasLaborales: references };
		});
	};

	const addReference = () => {
		setFormData((prev) => {
			const references = Array.isArray(prev.referenciasLaborales)
				? [...prev.referenciasLaborales]
				: [];
			references.push(createReference());
			return { ...prev, referenciasLaborales: references };
		});
	};

	const removeReference = (index) => {
		setFormData((prev) => {
			const references = Array.isArray(prev.referenciasLaborales)
				? [...prev.referenciasLaborales]
				: [];
			if (references.length <= 1) {
				return prev;
			}
			references.splice(index, 1);
			return { ...prev, referenciasLaborales: references };
		});
	};

	const buildPayload = (data) => {
		const references = Array.isArray(data.referenciasLaborales)
			? data.referenciasLaborales
			: [];
		return {
			...data,
			referenciasLaborales: references.map((ref) => ({
				nombre: String(ref?.nombre || "").trim(),
				apellido: String(ref?.apellido || "").trim(),
				telefono: String(ref?.telefono || "").trim(),
			})),
		};
	};

	const getMissingRequiredFields = (data) => {
		const requiredFields = [
			"primerNombre",
			"primerApellido",
			"tipoDocumento",
			"numeroDocumento",
			"correoElectronico",
			"phone",
			"pais",
			"ciudad",
			"professionalProfile",
			"technicalSkills",
		];
		const missing = requiredFields.filter((field) => {
			const value = data[field];
			if (value === null || value === undefined) {
				return true;
			}
			return String(value).trim().length === 0;
		});
		if (
			!String(data.experiences || "").trim() &&
			!String(data.educations || "").trim()
		) {
			missing.push("trayectoria");
		}
		return missing;
	};

	const ensureRequiredFields = () => {
		if (formRef.current && !formRef.current.reportValidity()) {
			showError("Debes completar todos los campos obligatorios.");
			return false;
		}
		const missing = getMissingRequiredFields(formData);
		const references = Array.isArray(formData.referenciasLaborales)
			? formData.referenciasLaborales
			: [];
		const referencesValid =
			references.length > 0 &&
			references.every(
				(ref) =>
					String(ref?.nombre || "").trim() &&
					String(ref?.apellido || "").trim() &&
					/^[0-9]{10}$/.test(String(ref?.telefono || "")),
			);
		if (!referencesValid) {
			missing.push("referenciasLaborales");
		}
		if (!missing.length) {
			return true;
		}
		const labels = missing
			.map((field) =>
				field === "trayectoria" ? "Experiencia o educación" : getLabel(field),
			)
			.join(", ");
		showError(`Completa los campos obligatorios: ${labels}.`);
		return false;
	};

	const handleSaveDraft = async (e) => {
		e.preventDefault();
		clear();
		if (!ensureRequiredFields()) {
			return;
		}
		setIsSubmitting(true);

		try {
			const payload = buildPayload(formData);
			const result = await saveOrUpdateCurriculum(payload);
			if (result.success) {
				if (estadoActual !== "BORRADOR") {
					const stateResult = await updateEstado("BORRADOR");
					if (!stateResult.success) {
						showError(
							stateResult.error || "No fue posible marcar como BORRADOR",
						);
						return;
					}
				}
				showSuccess("Curriculum guardado como borrador");
				setIsEditing(false);
			} else {
				showError(result.error || "Error al guardar el curriculum");
			}
		} catch {
			showError("Error inesperado al guardar el curriculum");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleMarkReady = async () => {
		clear();
		if (!ensureRequiredFields()) {
			return;
		}
		setIsSubmitting(true);
		try {
			const payload = buildPayload(formData);
			const result = await saveOrUpdateCurriculum(payload);
			if (!result.success) {
				showError(result.error || "Error al guardar el curriculum");
				return;
			}
			const stateResult = await updateEstado("LISTA");
			if (stateResult.success) {
				showSuccess("Curriculum marcado como LISTA");
				setIsEditing(false);
				return;
			}
			const details = stateResult.details;
			if (details && typeof details === "object") {
				const message = Object.values(details).filter(Boolean).join(" ");
				showError(message || stateResult.error);
				return;
			}
			showError(stateResult.error || "No fue posible marcar como LISTA");
		} catch (_err) {
			showError("Error inesperado al marcar como LISTA");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleToggleVisibilidad = async () => {
		if (!hasCurriculum) {
			showError("Primero debes crear tu curriculum.");
			return;
		}
		const result = await updateVisibilidad(!visibleEmpresas);
		if (result.success) {
			showSuccess(
				result.data?.visibleEmpresas
					? "Visibilidad activada para empresas"
					: "Visibilidad desactivada para empresas",
			);
			return;
		}
		showError(result.error || "No fue posible actualizar la visibilidad");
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
		} catch {
			showError("Error inesperado al eliminar el curriculum");
		} finally {
			setIsSubmitting(false);
		}
	};

	// Funciones para la funcionalidad de IA
	const handleAIProcess = () => {
		if (!hasPDF) {
			showError(
				"Necesitas tener un PDF de currículum subido para usar esta funcionalidad.",
			);
			return;
		}

		// Verificar si hay datos existentes
		const hasExistingData = Object.values(formData).some((value) => {
			if (Array.isArray(value)) {
				return value.length > 0;
			}
			return value && String(value).trim() !== "";
		});

		if (hasExistingData) {
			setShowConfirmDialog(true);
		} else {
			processWithAI();
		}
	};

	const handleRefresh = () => {
		refreshCurriculum();
		showSuccess("Información del currículum actualizada.");
	};

	const processWithAI = async () => {
		setIsProcessingAI(true);
		setShowConfirmDialog(false);
		clear();

		try {
			const result = await aiService.processCurriculumPDF();

			if (result.success && result.data) {
				// Llenar el formulario con los datos de la IA
				const referencias = normalizeReferences(
					result.data.referenciasLaborales,
				);
				setFormData({
					primerNombre: result.data.primerNombre || formData.primerNombre,
					segundoNombre: result.data.segundoNombre || formData.segundoNombre,
					primerApellido: result.data.primerApellido || formData.primerApellido,
					segundoApellido:
						result.data.segundoApellido || formData.segundoApellido,
					tipoDocumento: formData.tipoDocumento, // Mantener el tipo de documento actual
					numeroDocumento: formData.numeroDocumento, // Mantener el número de documento actual
					correoElectronico:
						result.data.correoElectronico || formData.correoElectronico,
					fullName: formData.fullName, // Mantener el nombre completo actual
					phone: result.data.phone || formData.phone,
					portfolio: formData.portfolio, // Mantener el portafolio actual
					professionalProfile:
						result.data.professionalProfile || formData.professionalProfile,
					technicalSkills:
						result.data.technicalSkills || formData.technicalSkills,
					softSkills: result.data.softSkills || formData.softSkills,
					experiences: result.data.experiences || formData.experiences,
					educations: result.data.educations || formData.educations,
					projects: result.data.projects || formData.projects,
					referenciasLaborales:
						referencias.length > 0
							? referencias
							: formData.referenciasLaborales,
				});

				showSuccess(
					"¡Información extraída exitosamente del PDF! Revisa y edita los campos según sea necesario.",
				);
				setIsEditing(true); // Activar modo de edición automáticamente

				// Refrescar los datos del currículum después de un procesamiento exitoso
				setTimeout(() => {
					refreshCurriculum();
				}, 1000); // Esperar 1 segundo para que el backend procese completamente
			} else {
				showError(
					result.error ||
						"No se pudo procesar el PDF. Verifica que sea un currículum válido.",
				);
			}
		} catch (error) {
			console.error("Error processing AI:", error);
			showError(
				error.message ||
					"Error al procesar el currículum con IA. Inténtalo de nuevo.",
			);
		} finally {
			setIsProcessingAI(false);
		}
	};

	const handleCancel = () => {
		if (curriculum) {
			const referencias = normalizeReferences(curriculum.referenciasLaborales);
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
				professionalProfile: curriculum.professionalProfile || "",
				technicalSkills: curriculum.technicalSkills || "",
				softSkills: curriculum.softSkills || "",
				experiences: curriculum.experiences || "",
				educations: curriculum.educations || "",
				projects: curriculum.projects || "",
				referenciasLaborales:
					referencias.length > 0
						? referencias
						: [{ nombre: "", apellido: "", telefono: "" }],
			});
		}
		setIsEditing(false);
		clear();
	};

	if (loading) {
		return (
			<div className="flex justify-center items-center py-12">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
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
						aria-hidden="true"
						focusable="false"
						className="w-5 h-5 text-red-500 mr-2"
						fill="currentColor"
						viewBox="0 0 20 20"
					>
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
					<div className="mt-3 flex flex-wrap items-center gap-3">
						<span
							className={`text-xs px-2 py-1 rounded-full border ${
								estadoActual === "LISTA"
									? isDark
										? "border-green-700 text-green-200 bg-green-900/30"
										: "border-green-200 text-green-700 bg-green-50"
									: isDark
										? "border-gray-600 text-gray-200 bg-gray-800"
										: "border-gray-200 text-gray-700 bg-gray-50"
							}`}
						>
							Estado: {estadoActual}
						</span>
						<label
							className={`flex items-center gap-2 text-xs ${theme.textSecondary}`}
						>
							<input
								type="checkbox"
								checked={visibleEmpresas}
								onChange={handleToggleVisibilidad}
								disabled={!hasCurriculum || isSubmitting}
								className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
							/>
							<span>Visible para empresas</span>
						</label>
					</div>
				</div>
				{isEditing ? (
					<button
						type="button"
						onClick={handleCancel}
						className={`px-6 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
							isDark
								? "text-gray-100 bg-gray-700 hover:bg-gray-600"
								: "text-gray-800 bg-gray-100 hover:bg-gray-200"
						}`}
						disabled={isSubmitting}
					>
						<span className="flex items-center">
							<svg
								aria-hidden="true"
								focusable="false"
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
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
				) : (
					<div className="flex flex-wrap gap-2 sm:gap-3">
						{/* Botón de refrescar duplicado */}
						<button
							type="button"
							onClick={handleRefresh}
							disabled={isSubmitting}
							className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
								isDark
									? "text-blue-100 bg-blue-700 hover:bg-blue-600"
									: "text-slate-900 bg-yellow-400 hover:bg-yellow-300"
							} disabled:opacity-50 flex items-center`}
							title="Refrescar información del currículum"
						>
							<svg
								aria-hidden="true"
								focusable="false"
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
								/>
							</svg>
							<span className="hidden sm:inline">Refrescar</span>
						</button>
						{hasPDF && (
							<button
								type="button"
								onClick={handleAIProcess}
								disabled={isProcessingAI || isSubmitting}
								className={`px-4 sm:px-6 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
									isDark
										? "text-purple-100 bg-purple-700 hover:bg-purple-600 disabled:bg-purple-800 disabled:text-purple-300"
										: "text-slate-900 bg-yellow-300 hover:bg-yellow-200 disabled:bg-yellow-100 disabled:text-yellow-500"
								} disabled:opacity-50 flex items-center`}
							>
								{isProcessingAI ? (
									<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
								) : (
									<svg
										aria-hidden="true"
										focusable="false"
										className="w-4 h-4 mr-2"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
										/>
									</svg>
								)}
								<span className="hidden sm:inline">
									{isProcessingAI ? "Procesando..." : "Llenar con IA"}
								</span>
								<span className="sm:hidden">
									{isProcessingAI ? "IA..." : "IA"}
								</span>
							</button>
						)}
						<button
							type="button"
							onClick={() => setIsEditing(true)}
							className={`px-4 sm:px-6 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
								isDark
									? "text-gray-100 bg-gray-700 hover:bg-gray-600"
									: "text-white bg-blue-900 hover:bg-blue-800"
							} flex items-center`}
							disabled={isSubmitting}
						>
							<svg
								aria-hidden="true"
								focusable="false"
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
								/>
							</svg>
							<span className="hidden sm:inline">Editar</span>
						</button>
					</div>
				)}
			</div>

			<ValidationMessage
				message={message}
				type={type}
				isVisible={isVisible}
				onClose={clear}
			/>

			<form ref={formRef} onSubmit={handleSaveDraft} className="space-y-6">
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
					theme={theme}
					isDark={isDark}
					handleReferenceChange={handleReferenceChange}
					addReference={addReference}
					removeReference={removeReference}
				/>
			</form>

			{/* Sección de Acciones de IA */}
			<AIActionsSection
				isEditing={isEditing}
				hasPDF={hasPDF}
				isProcessingAI={isProcessingAI}
				isSubmitting={isSubmitting}
				saving={saving}
				hasCurriculum={hasCurriculum}
				showConfirmDialog={showConfirmDialog}
				setShowConfirmDialog={setShowConfirmDialog}
				handleAIProcess={handleAIProcess}
				handleCancel={handleCancel}
				handleDelete={handleDelete}
				handleSaveDraft={handleSaveDraft}
				handleMarkReady={handleMarkReady}
				processWithAI={processWithAI}
				setIsEditing={setIsEditing}
				handleRefresh={handleRefresh}
			/>
		</div>
	);
};

export default CurriculumTextSection;
