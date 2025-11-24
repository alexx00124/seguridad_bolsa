import React, { useState, useEffect } from "react";
import { useTheme } from "../../../../hooks/useTheme.jsx";
import {
	useFormValidation,
	ValidationMessage,
} from "../validations/validations.jsx";

export const ProfileForm = ({ profile, onUpdate, onRefresh }) => {
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();
	const { message, type, isVisible, showError, showSuccess, clear } =
		useFormValidation();

	const NAME_REGEX = /^[A-Za-zÀ-ÿ\u00f1\u00d1\s]+$/; // Letras, espacios y acentos
	const [formData, setFormData] = useState({
		primerNombre: "",
		segundoNombre: "",
		primerApellido: "",
		segundoApellido: "",
		tipoDocumento: "CC",
		numeroDocumento: "",
	});

	const [isEditing, setIsEditing] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);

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
			msg =
				field === "numeroDocumento"
					? "Debe tener al menos 6 dígitos."
					: "Debe tener al menos 2 caracteres.";
		} else if (v.tooLong) {
			msg =
				field === "numeroDocumento"
					? "Debe tener máximo 15 dígitos."
					: "Debe tener máximo 30 caracteres.";
		} else if (v.patternMismatch) {
			msg =
				field === "numeroDocumento"
					? "Solo números (0-9)."
					: "Solo letras, espacios y acentos.";
		} else {
			msg = "Revisa este campo.";
		}
		e.target.setCustomValidity(msg);
	};

	const clearCustomValidity = (e) => {
		e.target.setCustomValidity("");
	};

	// Actualizar formData cuando cambie el profile
	useEffect(() => {
		if (profile) {
			setFormData({
				primerNombre: profile.primerNombre || "",
				segundoNombre: profile.segundoNombre || "",
				primerApellido: profile.primerApellido || "",
				segundoApellido: profile.segundoApellido || "",
				tipoDocumento: profile.tipoDocumento || "CC",
				numeroDocumento: profile.numeroDocumento || "",
			});
		}
	}, [profile]);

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

		setFormData({
			...formData,
			[name]: newValue,
		});
	};

	const isValidName = (val, required = false) => {
		const v = (val || "").trim();
		if (!v) return !required; // vacío permitido si no es requerido
		if (v.length < 2 || v.length > 30) return false;
		return NAME_REGEX.test(v);
	};

	const isValidDocType = (val) => ["CC", "TI", "CE", "PP", "PEP"].includes(val);
	const isValidDocNumber = (val) => {
		const v = (val || "").trim();
		return /^\d{6,15}$/.test(v);
	};

	const validateForm = () => {
		clear();
		// Nombres y apellidos
		if (!isValidName(formData.primerNombre, true)) {
			showError("Primer nombre inválido: 2-30 letras, espacios y acentos.");
			return false;
		}
		if (!isValidName(formData.primerApellido, true)) {
			showError("Primer apellido inválido: 2-30 letras, espacios y acentos.");
			return false;
		}
		if (!isValidName(formData.segundoNombre, false)) {
			showError(
				"Segundo nombre inválido: solo letras, espacios y acentos (2-30).",
			);
			return false;
		}
		if (!isValidName(formData.segundoApellido, false)) {
			showError(
				"Segundo apellido inválido: solo letras, espacios y acentos (2-30).",
			);
			return false;
		}

		// Tipo de documento
		if (!isValidDocType(formData.tipoDocumento)) {
			showError("Tipo de documento inválido. Usa CC, TI, CE, PP o PEP.");
			return false;
		}

		// Número de documento
		if (!isValidDocNumber(formData.numeroDocumento)) {
			showError("Número de documento inválido: 6-15 dígitos, solo números.");
			return false;
		}

		return true;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsSubmitting(true);

		// Validación previa al envío
		const ok = validateForm();
		if (!ok) {
			setIsSubmitting(false);
			return;
		}

		try {
			const result = await onUpdate(formData);
			if (result.success) {
				setIsEditing(false);
				onRefresh();
				showSuccess("Perfil actualizado correctamente.");
			}
		} catch (error) {
			console.error("Error al actualizar perfil:", error);
			showError("Error al actualizar el perfil. Inténtalo de nuevo.");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCancel = () => {
		// Restaurar datos originales
		if (profile) {
			setFormData({
				primerNombre: profile.primerNombre || "",
				segundoNombre: profile.segundoNombre || "",
				primerApellido: profile.primerApellido || "",
				segundoApellido: profile.segundoApellido || "",
				tipoDocumento: profile.tipoDocumento || "CC",
				numeroDocumento: profile.numeroDocumento || "",
			});
		}
		setIsEditing(false);
	};

	return (
		<div
			className={`${isDark ? "bg-gray-800" : "bg-white"} shadow-lg rounded-lg p-8 border ${theme.border}`}
		>
			<div className="flex justify-between items-center mb-8">
				<div>
					<h2 className={`text-xl font-semibold ${theme.text}`}>
						Información Personal
					</h2>
					<p className={`${theme.textSecondary} mt-1`}>
						Gestiona tu información básica de perfil
					</p>
				</div>
				<button
					onClick={() => setIsEditing(!isEditing)}
					className={`px-6 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
						isEditing
							? `${isDark ? "text-gray-100 bg-gray-700 hover:bg-gray-600" : "text-gray-800 bg-gray-100 hover:bg-gray-200"}`
							: `${isDark ? "text-gray-100 bg-gray-700 hover:bg-gray-600" : "text-gray-800 bg-gray-200 hover:bg-gray-300"}`
					}`}
					disabled={isSubmitting}
				>
					{isEditing ? (
						<span className="flex items-center">
							<svg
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
					) : (
						<span className="flex items-center">
							<svg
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
							Editar
						</span>
					)}
				</button>
			</div>

			<ValidationMessage message={message} type={type} isVisible={isVisible} />

			<form onSubmit={handleSubmit} className="space-y-6">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div className="space-y-2">
						<label className={`block text-sm font-semibold ${theme.text}`}>
							Primer Nombre *
						</label>
						<input
							type="text"
							name="primerNombre"
							value={formData.primerNombre}
							onChange={handleChange}
							onInvalid={handleInvalid("primerNombre")}
							onInput={clearCustomValidity}
							onBlur={(e) => e.target.reportValidity()}
							disabled={!isEditing || isSubmitting}
							className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
							placeholder="Ingresa tu primer nombre"
							minLength={2}
							maxLength={30}
							pattern="^[A-Za-zÀ-ÿ\s]+$"
							required
						/>
					</div>

					<div className="space-y-2">
						<label className={`block text-sm font-semibold ${theme.text}`}>
							Segundo Nombre
						</label>
						<input
							type="text"
							name="segundoNombre"
							value={formData.segundoNombre}
							onChange={handleChange}
							onInvalid={handleInvalid("segundoNombre")}
							onInput={clearCustomValidity}
							onBlur={(e) => e.target.reportValidity()}
							disabled={!isEditing || isSubmitting}
							className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
							placeholder="Ingresa tu segundo nombre (opcional)"
							minLength={2}
							maxLength={30}
							pattern="^[A-Za-zÀ-ÿ\s]+$"
						/>
					</div>

					<div className="space-y-2">
						<label className={`block text-sm font-semibold ${theme.text}`}>
							Primer Apellido *
						</label>
						<input
							type="text"
							name="primerApellido"
							value={formData.primerApellido}
							onChange={handleChange}
							onInvalid={handleInvalid("primerApellido")}
							onInput={clearCustomValidity}
							onBlur={(e) => e.target.reportValidity()}
							disabled={!isEditing || isSubmitting}
							className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
							placeholder="Ingresa tu primer apellido"
							minLength={2}
							maxLength={30}
							pattern="^[A-Za-zÀ-ÿ\s]+$"
							required
						/>
					</div>

					<div className="space-y-2">
						<label className={`block text-sm font-semibold ${theme.text}`}>
							Segundo Apellido
						</label>
						<input
							type="text"
							name="segundoApellido"
							value={formData.segundoApellido}
							onChange={handleChange}
							onInvalid={handleInvalid("segundoApellido")}
							onInput={clearCustomValidity}
							onBlur={(e) => e.target.reportValidity()}
							disabled={!isEditing || isSubmitting}
							className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
							placeholder="Ingresa tu segundo apellido (opcional)"
							maxLength={30}
							minLength={2}
							pattern="^[A-Za-zÀ-ÿ\s]+$"
						/>
					</div>

					<div className="space-y-2">
						<label className={`block text-sm font-semibold ${theme.text}`}>
							Tipo de Documento *
						</label>
						<select
							name="tipoDocumento"
							value={formData.tipoDocumento}
							onChange={handleChange}
							onInvalid={handleInvalid("tipoDocumento")}
							onInput={clearCustomValidity}
							disabled={!isEditing || isSubmitting}
							className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
							required
						>
							<option value="CC">Cédula de Ciudadanía</option>
							<option value="CE">Cédula de Extranjería</option>
							<option value="TI">Tarjeta de Identidad</option>
							<option value="PP">Pasaporte</option>
							<option value="PEP">Permiso Especial de Permanencia (PEP)</option>
						</select>
					</div>

					<div className="space-y-2">
						<label className={`block text-sm font-semibold ${theme.text}`}>
							Número de Documento *
						</label>
						<input
							type="text"
							name="numeroDocumento"
							value={formData.numeroDocumento}
							onChange={handleChange}
							onInvalid={handleInvalid("numeroDocumento")}
							onInput={clearCustomValidity}
							onBlur={(e) => e.target.reportValidity()}
							disabled={!isEditing || isSubmitting}
							className={`w-full px-4 py-3 border ${theme.border} rounded-lg focus:outline-none focus:ring-2 ${isDark ? "focus:ring-gray-400" : "focus:ring-gray-500"} focus:border-transparent transition-all duration-200 ${isDark ? "bg-gray-900 text-gray-100 disabled:bg-gray-800 disabled:text-gray-400" : "bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"}`}
							placeholder="Ingresa tu número de documento"
							inputMode="numeric"
							pattern="\d*"
							minLength={6}
							maxLength={15}
							required
						/>
					</div>
				</div>

				{isEditing && (
					<div
						className={`flex justify-end space-x-4 pt-6 border-t ${theme.border}`}
					>
						<button
							type="button"
							onClick={handleCancel}
							disabled={isSubmitting}
							className={`px-6 py-3 text-sm font-medium ${isDark ? "text-gray-100 bg-gray-700 hover:bg-gray-600" : "text-gray-800 bg-gray-100 hover:bg-gray-200"} rounded-lg disabled:opacity-50 transition-colors duration-200`}
						>
							Cancelar
						</button>
						<button
							type="submit"
							disabled={isSubmitting}
							className={`px-6 py-3 text-sm font-medium ${isDark ? "text-gray-100 bg-gray-700 hover:bg-gray-600" : "text-white bg-gray-800 hover:bg-gray-900"} rounded-lg disabled:opacity-50 flex items-center transition-colors duration-200`}
						>
							{isSubmitting && (
								<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
							)}
							<svg
								className="w-4 h-4 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M5 13l4 4L19 7"
								/>
							</svg>
							{isSubmitting ? "Guardando..." : "Guardar Cambios"}
						</button>
					</div>
				)}
			</form>
		</div>
	);
};
