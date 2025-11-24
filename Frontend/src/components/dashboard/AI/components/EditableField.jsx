import React, { useState, useRef, useEffect } from "react";
import {
	PencilIcon,
	CheckIcon,
	XMarkIcon,
	SparklesIcon,
	MicrophoneIcon,
} from "@heroicons/react/24/outline";

export const EditableField = ({
	label,
	value,
	onSave,
	onGetRecommendation,
	onVoiceInput,
	recommendation,
	loading,
	multiline = false,
	placeholder = "Ingresa información aquí...",
	fieldName,
	maxLength = null,
	showVoiceButton = false,
}) => {
	const [isEditing, setIsEditing] = useState(false);
	const [editValue, setEditValue] = useState(value || "");
	const [showRecommendation, setShowRecommendation] = useState(false);
	const [isRecording, setIsRecording] = useState(false);
	const [voiceError, setVoiceError] = useState(""); // NUEVO: para errores de voz
	const inputRef = useRef(null);
	const textareaRef = useRef(null);

	useEffect(() => {
		setEditValue(value || "");
	}, [value]);

	useEffect(() => {
		if (isEditing) {
			const ref = multiline ? textareaRef : inputRef;
			if (ref.current) {
				ref.current.focus();
				const length = editValue.length;
				ref.current.setSelectionRange(length, length);
			}
		}
	}, [isEditing, multiline, editValue]);

	const handleEdit = () => {
		setIsEditing(true);
		setShowRecommendation(false);
	};

	const handleSave = () => {
		onSave(editValue);
		setIsEditing(false);
		setShowRecommendation(false);
	};

	const handleCancel = () => {
		setEditValue(value || "");
		setIsEditing(false);
		setShowRecommendation(false);
	};

	const handleKeyDown = (e) => {
		if (e.key === "Enter" && !multiline) {
			e.preventDefault();
			handleSave();
		} else if (e.key === "Escape") {
			handleCancel();
		}
	};

	const handleGetRecommendation = async () => {
		if (onGetRecommendation) {
			setShowRecommendation(true);
			await onGetRecommendation(fieldName, editValue);
		}
	};

	const handleVoiceInput = async () => {
		if (onVoiceInput && !isRecording) {
			setIsRecording(true);
			setVoiceError(""); // Limpiar errores previos
			try {
				const voiceText = await onVoiceInput(fieldName);
				if (voiceText) {
					// El texto ya se actualizó en tiempo real, solo confirmar el final
					setEditValue(voiceText);
				}
			} catch (error) {
				console.error("Error with voice input:", error);
				// Mostrar el error de forma menos intrusiva
				setVoiceError(error.message || "Error al procesar la voz");
			} finally {
				setIsRecording(false);
			}
		}
	};

	const handleUseRecommendation = () => {
		if (recommendation) {
			// Fix: Handle different recommendation formats properly
			let suggestionText = "";

			if (typeof recommendation === "string") {
				suggestionText = recommendation;
			} else if (typeof recommendation === "object") {
				suggestionText =
					recommendation.suggestion ||
					recommendation.recommendations ||
					recommendation.currentValue ||
					JSON.stringify(recommendation);
			}

			setEditValue(suggestionText);
			setShowRecommendation(false);
		}
	};

	const renderRecommendationContent = () => {
		if (!recommendation) return null;

		// Fix: Properly handle different recommendation object structures
		let suggestionText = "";
		let explanationText = "";

		if (typeof recommendation === "string") {
			suggestionText = recommendation;
		} else if (typeof recommendation === "object") {
			suggestionText =
				recommendation.suggestion ||
				recommendation.recommendations ||
				recommendation.currentValue ||
				"No hay sugerencia disponible";
			explanationText = recommendation.explanation || "";
		}

		return (
			<div className="flex-1">
				<h4 className="text-sm font-medium text-purple-800 mb-2">
					Sugerencia de IA:
				</h4>
				<p className="text-sm text-purple-700">{suggestionText}</p>
				{explanationText && (
					<p className="text-xs text-purple-600 mt-2">{explanationText}</p>
				)}
			</div>
		);
	};

	const renderInput = () => {
		const baseClasses =
			"w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

		if (multiline) {
			return (
				<textarea
					ref={textareaRef}
					value={editValue}
					onChange={(e) => setEditValue(e.target.value)}
					onKeyDown={handleKeyDown}
					placeholder={placeholder}
					maxLength={maxLength}
					className={`${baseClasses} min-h-[100px] resize-vertical`}
					rows={4}
				/>
			);
		}

		return (
			<input
				ref={inputRef}
				type="text"
				value={editValue}
				onChange={(e) => setEditValue(e.target.value)}
				onKeyDown={handleKeyDown}
				placeholder={placeholder}
				maxLength={maxLength}
				className={baseClasses}
			/>
		);
	};

	return (
		<div className="mb-6">
			<div className="flex items-center justify-between mb-2">
				<label className="block text-sm font-medium text-gray-700">
					{label}
				</label>
				<div className="flex space-x-1">
					{showVoiceButton && !isEditing && (
						<button
							onClick={handleVoiceInput}
							disabled={isRecording}
							className={`inline-flex items-center px-2 py-1 text-xs rounded transition-colors ${
								isRecording
									? "text-red-600 bg-red-50 animate-pulse border border-red-200"
									: "text-blue-600 hover:text-blue-800 hover:bg-blue-50"
							}`}
							title={
								isRecording
									? "Habla ahora... Pausa para finalizar"
									: "Grabar con voz"
							}
						>
							<MicrophoneIcon
								className={`h-4 w-4 ${isRecording ? "animate-pulse" : ""}`}
							/>
						</button>
					)}
					{!isEditing && (
						<button
							onClick={handleEdit}
							className="inline-flex items-center px-2 py-1 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
							title="Editar campo"
						>
							<PencilIcon className="h-4 w-4" />
						</button>
					)}
				</div>
			</div>

			{isEditing ? (
				<div className="space-y-3">
					{renderInput()}

					{maxLength && (
						<div className="text-xs text-gray-500 text-right">
							{editValue.length}/{maxLength}
						</div>
					)}

					<div className="flex items-center justify-between">
						<div className="flex space-x-2">
							<button
								onClick={handleGetRecommendation}
								disabled={loading}
								className="inline-flex items-center px-3 py-1.5 text-sm text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded-md transition-colors disabled:opacity-50"
								title="Obtener sugerencia de IA"
							>
								<SparklesIcon className="h-4 w-4 mr-1" />
								{loading ? "Generando..." : "IA Sugerencia"}
							</button>

							{showVoiceButton && (
								<button
									onClick={handleVoiceInput}
									disabled={isRecording}
									className={`inline-flex items-center px-3 py-1.5 text-sm rounded-md transition-colors ${
										isRecording
											? "text-red-600 bg-red-50 border border-red-200 animate-pulse"
											: "text-blue-600 hover:text-blue-800 hover:bg-blue-50 border border-blue-200"
									}`}
									title={
										isRecording
											? "Hablando en tiempo real..."
											: "Activar reconocimiento de voz"
									}
								>
									<MicrophoneIcon
										className={`h-4 w-4 mr-1 ${isRecording ? "animate-pulse" : ""}`}
									/>
									{isRecording ? "Escuchando..." : "Voz en vivo"}
								</button>
							)}
						</div>

						<div className="flex space-x-2">
							<button
								onClick={handleCancel}
								className="inline-flex items-center px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
							>
								<XMarkIcon className="h-4 w-4 mr-1" />
								Cancelar
							</button>
							<button
								onClick={handleSave}
								className="inline-flex items-center px-3 py-1.5 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
							>
								<CheckIcon className="h-4 w-4 mr-1" />
								Guardar
							</button>
						</div>
					</div>

					{voiceError && (
						<div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-600">
							{voiceError}
						</div>
					)}

					{showRecommendation && recommendation && (
						<div className="mt-3 p-4 bg-purple-50 border border-purple-200 rounded-md">
							<div className="flex items-start justify-between">
								{renderRecommendationContent()}
								<button
									onClick={handleUseRecommendation}
									className="ml-3 px-3 py-1 text-xs text-purple-700 bg-purple-100 hover:bg-purple-200 rounded-md transition-colors"
								>
									Usar sugerencia
								</button>
							</div>
						</div>
					)}
				</div>
			) : (
				<div className="p-3 bg-gray-50 border border-gray-200 rounded-md min-h-[44px] flex items-center">
					{value ? (
						<span className="text-gray-900 whitespace-pre-wrap">{value}</span>
					) : (
						<span className="text-gray-500 italic">{placeholder}</span>
					)}
				</div>
			)}
		</div>
	);
};
