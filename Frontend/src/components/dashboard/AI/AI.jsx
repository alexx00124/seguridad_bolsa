import React, { useState, useEffect } from "react";
import {
	SparklesIcon,
	DocumentTextIcon,
	BriefcaseIcon,
	EyeIcon,
} from "@heroicons/react/24/outline";
import { EditableField } from "./components/EditableField";
import { LaTeXPreview } from "./components/LaTeXPreview";
import { RealtimePreview } from "./components/RealtimePreview";
import { useIACurriculum } from "./hooks/useIACurriculum";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition";
import { profileAPI } from "../Profile/api/profile.api";
import { useAuth } from "../../../context/AuthContextt";

export const AI = () => {
	const { user } = useAuth(); // Para obtener email
	const {
		loading,
		error,
		recommendations,
		latexCode,
		pdfBlob,
		profileData,
		fetchProfile,
		getFieldRecommendation,
		generateLatex,
		generatePDF,
		downloadPDF,
		clearError,
	} = useIACurriculum();

	const {
		startListening,
		isSupported: voiceSupported,
		stopListening,
	} = useSpeechRecognition();

	const [formData, setFormData] = useState({
		nombre: "",
		email: "",
		telefono: "",
		direccion: "",
		numeroDocumento: "",
		tipoDocumento: "",
		titulo: "",
		resumen: "",
		experiencia: "",
		educacion: "",
		habilidades: "",
		idiomas: "",
		certificaciones: "",
		proyectos: "",
	});

	const [targetJob, setTargetJob] = useState("");
	const [keywords, setKeywords] = useState("");
	const [step, setStep] = useState(1);
	const [showPreview, setShowPreview] = useState(true);

	// Estados para guardado explícito de información personal
	const [personalSaving, setPersonalSaving] = useState(false);
	const [personalSaveStatus, setPersonalSaveStatus] = useState("");

	useEffect(() => {
		loadProfile();
	}, []);

	useEffect(() => {
		if (profileData && user) {
			// Aceptar tanto profileData.perfil como profileData directo
			const perfil = profileData.perfil || profileData || {};
			const nombreCompleto =
				`${perfil.primerNombre || ""} ${perfil.segundoNombre || ""} ${perfil.primerApellido || ""} ${perfil.segundoApellido || ""}`.trim();

			setFormData({
				nombre: nombreCompleto,
				email: user.email || "",
				telefono: perfil.telefono || "",
				direccion: perfil.direccion || "",
				numeroDocumento: perfil.numeroDocumento || "",
				tipoDocumento: perfil.tipoDocumento || "",
				titulo: perfil.titulo || "",
				resumen: perfil.resumen || "",
				experiencia: perfil.experiencia || "",
				educacion: perfil.educacion || "",
				habilidades: perfil.habilidades || "",
				idiomas: perfil.idiomas || "",
				certificaciones: perfil.certificaciones || "",
				proyectos: perfil.proyectos || "",
			});
		}
	}, [profileData, user]);

	const loadProfile = async () => {
		await fetchProfile();
	};

	const handleFieldUpdate = (fieldName, value) => {
		const newFormData = { ...formData, [fieldName]: value };
		setFormData(newFormData);
	};

	// Helper: mapea "Nombre Completo" a los campos que espera el backend
	const mapNombreToProfilePayload = (fullName = "") => {
		const clean = (fullName || "").trim().replace(/\s+/g, " ");
		if (!clean) {
			return {
				primerNombre: "",
				segundoNombre: "",
				primerApellido: "",
				segundoApellido: "",
			};
		}
		const parts = clean.split(" ");
		let primerNombre = "",
			segundoNombre = "",
			primerApellido = "",
			segundoApellido = "";

		if (parts.length === 1) {
			primerNombre = parts[0];
		} else if (parts.length === 2) {
			primerNombre = parts[0];
			primerApellido = parts[1];
		} else if (parts.length === 3) {
			primerNombre = parts[0];
			segundoNombre = parts[1];
			primerApellido = parts[2];
		} else {
			// 4 o más: tomar los dos últimos como apellidos, el primero como primerNombre y el resto como segundoNombre
			primerNombre = parts[0];
			segundoNombre = parts.slice(1, parts.length - 2).join(" ");
			primerApellido = parts[parts.length - 2];
			segundoApellido = parts[parts.length - 1];
		}

		return { primerNombre, segundoNombre, primerApellido, segundoApellido };
	};

	const handleFieldSave = async (fieldName, value) => {
		const newFormData = { ...formData, [fieldName]: value };
		setFormData(newFormData);

		// Guardar en el backend con el payload correcto
		try {
			let payload = {};
			if (fieldName === "nombre") {
				payload = mapNombreToProfilePayload(value);
			} else {
				payload = { [fieldName]: value };
			}
			await profileAPI.updateProfile(payload);
		} catch (err) {
			console.error("Error updating profile:", err);
		}
	};

	const handleGetRecommendation = async (fieldName, fieldValue) => {
		await getFieldRecommendation(fieldName, fieldValue, formData);
	};

	const handleVoiceInput = async (fieldName) => {
		try {
			const voiceText = await startListening();
			return voiceText;
		} catch (error) {
			console.error("Voice input error:", error);
			return null;
		}
	};

	const handleGenerateLatex = async () => {
		const keywordArray = keywords
			.split(",")
			.map((k) => k.trim())
			.filter((k) => k);
		await generateLatex(targetJob, keywordArray, formData);
	};

	const handleGeneratePDF = async () => {
		const keywordArray = keywords
			.split(",")
			.map((k) => k.trim())
			.filter((k) => k);
		await generatePDF(targetJob, keywordArray, formData);
	};

	const resetFromProfile = async () => {
		try {
			await loadProfile();
		} catch (e) {
			console.error("Error resetting from profile:", e);
		}
	};

	// Función para guardar toda la información personal de una vez
	const savePersonalInfo = async () => {
		setPersonalSaving(true);
		setPersonalSaveStatus("");

		try {
			// Preparar payload con todos los campos personales
			const personalFields = {
				...mapNombreToProfilePayload(formData.nombre),
				telefono: formData.telefono,
				direccion: formData.direccion,
				numeroDocumento: formData.numeroDocumento,
				tipoDocumento: formData.tipoDocumento,
			};

			await profileAPI.updateProfile(personalFields);
			setPersonalSaveStatus("¡Información guardada exitosamente!");

			// Limpiar mensaje después de 3 segundos
			setTimeout(() => {
				setPersonalSaveStatus("");
			}, 3000);
		} catch (error) {
			console.error("Error saving personal info:", error);
			setPersonalSaveStatus("Error al guardar la información");
		} finally {
			setPersonalSaving(false);
		}
	};

	const renderEditForm = () => (
		<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
			{/* Form Section */}
			<div className="lg:col-span-2 space-y-6">
				<div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
					<div className="flex">
						<SparklesIcon className="h-5 w-5 text-blue-400 mt-0.5" />
						<div className="ml-3">
							<h3 className="text-sm font-medium text-blue-800">
								Edita tu currículum con IA
							</h3>
							<p className="mt-1 text-sm text-blue-700">
								Completa tu información personal y profesional. La IA te ayudará
								solo con contenido profesional.
							</p>
						</div>
					</div>
				</div>

				{/* Datos Básicos - SIN IA */}
				<div className="bg-gray-50 p-4 rounded-lg">
					<h3 className="text-lg font-medium text-gray-900 mb-4">
						Información Personal
					</h3>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-2">
								Nombre Completo
							</label>
							<input
								type="text"
								value={formData.nombre}
								onChange={(e) => handleFieldUpdate("nombre", e.target.value)}
								placeholder="Ej: Juan Pérez García"
								className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								maxLength={100}
							/>
						</div>

						<div>
							<label className="block text-sm font-medium text-gray-700 mb-2">
								Email
							</label>
							<input
								type="email"
								value={formData.email}
								readOnly
								className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
								placeholder="Email del usuario"
							/>
							<p className="text-xs text-gray-500 mt-1">
								El email se toma de tu cuenta de usuario
							</p>
						</div>

						<div>
							<label className="block text-sm font-medium text-gray-700 mb-2">
								Teléfono
							</label>
							<input
								type="text"
								value={formData.telefono}
								onChange={(e) => handleFieldUpdate("telefono", e.target.value)}
								placeholder="Ej: +57 300 123 4567"
								className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								maxLength={50}
							/>
						</div>

						<div>
							<label className="block text-sm font-medium text-gray-700 mb-2">
								Ubicación
							</label>
							<input
								type="text"
								value={formData.direccion}
								onChange={(e) => handleFieldUpdate("direccion", e.target.value)}
								placeholder="Ej: Bogotá, Colombia"
								className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								maxLength={200}
							/>
						</div>

						<div>
							<label className="block text-sm font-medium text-gray-700 mb-2">
								Tipo de Documento
							</label>
							<select
								value={formData.tipoDocumento}
								onChange={(e) =>
									handleFieldUpdate("tipoDocumento", e.target.value)
								}
								className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							>
								<option value="">Seleccionar</option>
								<option value="CC">Cédula de Ciudadanía</option>
								<option value="CE">Cédula de Extranjería</option>
								<option value="TI">Tarjeta de Identidad</option>
								<option value="PP">Pasaporte</option>
							</select>
						</div>

						<div>
							<label className="block text-sm font-medium text-gray-700 mb-2">
								Número de Documento
							</label>
							<input
								type="text"
								value={formData.numeroDocumento}
								onChange={(e) =>
									handleFieldUpdate("numeroDocumento", e.target.value)
								}
								placeholder="Ej: 12345678"
								className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								maxLength={20}
							/>
						</div>
					</div>

					{/* Botón para guardar todo de una */}
					<div className="flex justify-end pt-3">
						<button
							onClick={savePersonalInfo}
							disabled={personalSaving}
							className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${personalSaving ? "bg-gray-400 text-white" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
						>
							{personalSaving ? "Guardando..." : "Guardar Información Personal"}
						</button>
						{personalSaveStatus && (
							<div
								className={`ml-3 text-sm ${personalSaveStatus.includes("Error") ? "text-red-600" : "text-green-600"}`}
							>
								{personalSaveStatus}
							</div>
						)}
					</div>
				</div>

				{/* Campos profesionales - CON IA y Voz */}
				<EditableField
					label="Título Profesional"
					value={formData.titulo}
					onSave={(value) => handleFieldSave("titulo", value)}
					onGetRecommendation={handleGetRecommendation}
					onVoiceInput={handleVoiceInput}
					recommendation={recommendations.titulo}
					loading={loading}
					fieldName="titulo"
					placeholder="Ej: Desarrollador Full Stack Senior"
					maxLength={100}
					showVoiceButton={voiceSupported}
				/>

				<EditableField
					label="Resumen Profesional"
					value={formData.resumen}
					onSave={(value) => handleFieldSave("resumen", value)}
					onGetRecommendation={handleGetRecommendation}
					onVoiceInput={handleVoiceInput}
					recommendation={recommendations.resumen}
					loading={loading}
					fieldName="resumen"
					multiline
					placeholder="Describe tu perfil profesional, experiencia clave y objetivos..."
					maxLength={500}
					showVoiceButton={voiceSupported}
				/>

				<EditableField
					label="Experiencia Laboral"
					value={formData.experiencia}
					onSave={(value) => handleFieldSave("experiencia", value)}
					onGetRecommendation={handleGetRecommendation}
					onVoiceInput={handleVoiceInput}
					recommendation={recommendations.experiencia}
					loading={loading}
					fieldName="experiencia"
					multiline
					placeholder="Describe tu experiencia laboral más relevante..."
					maxLength={1000}
					showVoiceButton={voiceSupported}
				/>

				<EditableField
					label="Educación"
					value={formData.educacion}
					onSave={(value) => handleFieldSave("educacion", value)}
					onGetRecommendation={handleGetRecommendation}
					onVoiceInput={handleVoiceInput}
					recommendation={recommendations.educacion}
					loading={loading}
					fieldName="educacion"
					multiline
					placeholder="Describe tu formación académica..."
					maxLength={800}
					showVoiceButton={voiceSupported}
				/>

				<EditableField
					label="Habilidades Técnicas"
					value={formData.habilidades}
					onSave={(value) => handleFieldSave("habilidades", value)}
					onGetRecommendation={handleGetRecommendation}
					onVoiceInput={handleVoiceInput}
					recommendation={recommendations.habilidades}
					loading={loading}
					fieldName="habilidades"
					multiline
					placeholder="Lista tus habilidades técnicas y blandas..."
					maxLength={600}
					showVoiceButton={voiceSupported}
				/>

				<EditableField
					label="Idiomas"
					value={formData.idiomas}
					onSave={(value) => handleFieldSave("idiomas", value)}
					onGetRecommendation={handleGetRecommendation}
					onVoiceInput={handleVoiceInput}
					recommendation={recommendations.idiomas}
					loading={loading}
					fieldName="idiomas"
					multiline
					placeholder="Lista los idiomas que dominas y tu nivel..."
					maxLength={300}
					showVoiceButton={voiceSupported}
				/>

				<EditableField
					label="Certificaciones"
					value={formData.certificaciones}
					onSave={(value) => handleFieldSave("certificaciones", value)}
					onGetRecommendation={handleGetRecommendation}
					onVoiceInput={handleVoiceInput}
					recommendation={recommendations.certificaciones}
					loading={loading}
					fieldName="certificaciones"
					multiline
					placeholder="Lista tus certificaciones profesionales..."
					maxLength={800}
					showVoiceButton={voiceSupported}
				/>

				<EditableField
					label="Proyectos Destacados"
					value={formData.proyectos}
					onSave={(value) => handleFieldSave("proyectos", value)}
					onGetRecommendation={handleGetRecommendation}
					onVoiceInput={handleVoiceInput}
					recommendation={recommendations.proyectos}
					loading={loading}
					fieldName="proyectos"
					multiline
					placeholder="Describe tus proyectos más importantes..."
					maxLength={800}
					showVoiceButton={voiceSupported}
				/>

				<div className="flex justify-between pt-6">
					<button
						onClick={resetFromProfile}
						className="inline-flex items-center px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md transition-colors"
					>
						Restablecer desde mi perfil
					</button>
					<button
						onClick={() => setStep(2)}
						className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
					>
						Siguiente: Configuración
						<BriefcaseIcon className="h-4 w-4 ml-2" />
					</button>
				</div>
			</div>

			{/* Preview Section */}
			<div className="lg:col-span-1">
				<div className="sticky top-6">
					<button
						onClick={() => setShowPreview(!showPreview)}
						className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-t-md transition-colors lg:hidden"
					>
						Vista Previa
						<EyeIcon className="h-4 w-4" />
					</button>
					<div className={`${showPreview ? "block" : "hidden lg:block"}`}>
						<RealtimePreview formData={formData} />
					</div>
				</div>
			</div>
		</div>
	);

	const renderConfiguration = () => (
		<div className="space-y-6">
			<div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6">
				<div className="flex">
					<BriefcaseIcon className="h-5 w-5 text-green-400 mt-0.5" />
					<div className="ml-3">
						<h3 className="text-sm font-medium text-green-800">
							Optimización ATS
						</h3>
						<p className="mt-1 text-sm text-green-700">
							Configura el trabajo objetivo y palabras clave para optimizar tu
							currículum.
						</p>
					</div>
				</div>
			</div>

			<div>
				<label className="block text-sm font-medium text-gray-700 mb-2">
					Trabajo Objetivo (Opcional)
				</label>
				<input
					type="text"
					value={targetJob}
					onChange={(e) => setTargetJob(e.target.value)}
					placeholder="Ej: Desarrollador Frontend Senior"
					className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
					maxLength={200}
				/>
			</div>

			<div>
				<label className="block text-sm font-medium text-gray-700 mb-2">
					Palabras Clave (Opcional)
				</label>
				<input
					type="text"
					value={keywords}
					onChange={(e) => setKeywords(e.target.value)}
					placeholder="Ej: React, Node.js, TypeScript, AWS"
					className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
				/>
			</div>

			<div className="flex justify-between pt-6">
				<button
					onClick={() => setStep(1)}
					className="inline-flex items-center px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md transition-colors"
				>
					Volver: Edición
				</button>
				<button
					onClick={() => {
						setStep(3);
						handleGenerateLatex();
					}}
					disabled={loading}
					className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 rounded-md transition-colors"
				>
					{loading ? "Generando..." : "Generar Currículum"}
					<DocumentTextIcon className="h-4 w-4 ml-2" />
				</button>
			</div>
		</div>
	);

	const renderLatexPreview = () => (
		<div className="space-y-6">
			<div className="bg-purple-50 border border-purple-200 rounded-md p-4 mb-6">
				<div className="flex">
					<DocumentTextIcon className="h-5 w-5 text-purple-400 mt-0.5" />
					<div className="ml-3">
						<h3 className="text-sm font-medium text-purple-800">
							Currículum Optimizado
						</h3>
						<p className="mt-1 text-sm text-purple-700">
							Tu currículum ha sido optimizado con IA para superar filtros ATS.
						</p>
					</div>
				</div>
			</div>

			<LaTeXPreview
				latexCode={latexCode}
				onGeneratePDF={handleGeneratePDF}
				onDownloadPDF={() => downloadPDF("curriculum-optimizado.pdf")}
				loading={loading}
				pdfBlob={pdfBlob}
			/>

			<div className="flex justify-between pt-6">
				<button
					onClick={() => setStep(2)}
					className="inline-flex items-center px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md transition-colors"
				>
					Volver: Configuración
				</button>
				<div className="flex space-x-3">
					<button
						onClick={handleGenerateLatex}
						disabled={loading}
						className="inline-flex items-center px-6 py-3 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-300 hover:bg-blue-100 disabled:bg-gray-100 rounded-md transition-colors"
					>
						{loading ? "Regenerando..." : "Regenerar LaTeX"}
					</button>
					<button
						onClick={() => setStep(1)}
						className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md transition-colors"
					>
						Editar Información
						<SparklesIcon className="h-4 w-4 ml-2" />
					</button>
				</div>
			</div>
		</div>
	);

	return (
		<div className="max-w-7xl mx-auto">
			<div className="bg-white shadow rounded-lg">
				{/* Header */}
				<div className="px-6 py-4 border-b border-gray-200">
					<div className="flex items-center justify-between">
						<div>
							<h1 className="text-2xl font-bold text-gray-900 flex items-center">
								<SparklesIcon className="h-6 w-6 mr-2 text-purple-600" />
								Asistente IA para Currículum
							</h1>
							<p className="mt-1 text-sm text-gray-600">
								{step === 1 && "Completa tu información personal y profesional"}
								{step === 2 &&
									"Configura la optimización ATS para tu currículum"}
								{step === 3 && "Currículum optimizado listo para descargar"}
							</p>
						</div>

						{/* Step indicator */}
						<div className="flex items-center space-x-4">
							{[1, 2, 3].map((stepNumber) => (
								<div key={stepNumber} className="flex items-center">
									<div
										className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
											step === stepNumber
												? "bg-blue-600 text-white"
												: step > stepNumber
													? "bg-green-600 text-white"
													: "bg-gray-300 text-gray-600"
										}`}
									>
										{stepNumber}
									</div>
									{stepNumber < 3 && (
										<div
											className={`w-12 h-0.5 ml-2 ${
												step > stepNumber ? "bg-green-600" : "bg-gray-300"
											}`}
										/>
									)}
								</div>
							))}
						</div>
					</div>
				</div>

				{/* Error display */}
				{error && (
					<div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
						<div className="flex justify-between items-start">
							<p className="text-sm text-red-700">{error}</p>
							<button
								onClick={clearError}
								className="text-red-400 hover:text-red-600"
							>
								×
							</button>
						</div>
					</div>
				)}

				{/* Content */}
				<div className="p-6">
					{step === 1 && renderEditForm()}
					{step === 2 && renderConfiguration()}
					{step === 3 && renderLatexPreview()}
				</div>
			</div>
		</div>
	);
};
