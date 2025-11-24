import React from "react";
import {
	DocumentTextIcon,
	UserIcon,
	BriefcaseIcon,
	AcademicCapIcon,
} from "@heroicons/react/24/outline";

export const RealtimePreview = ({ formData, className = "" }) => {
	const hasAnyData = Object.values(formData || {}).some(
		(v) => typeof v === "string" && v.trim(),
	);

	if (!hasAnyData) {
		return (
			<div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
				<div className="text-center py-8">
					<DocumentTextIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
					<h3 className="text-lg font-medium text-gray-400 mb-2">
						Vista Previa del Currículum
					</h3>
					<p className="text-gray-400">
						Completa la información para ver la vista previa
					</p>
				</div>
			</div>
		);
	}

	return (
		<div
			className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`}
		>
			<div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
				<h3 className="text-lg font-semibold text-white flex items-center">
					<DocumentTextIcon className="h-5 w-5 mr-2" />
					Vista Previa - Currículum
				</h3>
			</div>

			<div className="p-6 max-h-96 overflow-y-auto">
				{/* Encabezado con datos personales */}
				<div className="mb-6 border-b border-gray-200 pb-4">
					<h1 className="text-2xl font-bold text-gray-900 text-center">
						{formData?.nombre || "Tu Nombre"}
					</h1>
					<div className="mt-3 text-sm text-gray-600 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
						{formData?.email && <span>{formData.email}</span>}
						{formData?.telefono && <span>{formData.telefono}</span>}
						{formData?.direccion && <span>{formData.direccion}</span>}
					</div>
				</div>

				{/* Título y resumen */}
				{formData.titulo && (
					<div className="mb-6 text-center">
						<h2 className="text-xl font-semibold text-gray-800">
							{formData.titulo}
						</h2>
						{formData.resumen && (
							<p className="text-sm text-gray-600 max-w-md mx-auto mt-2">
								{formData.resumen}
							</p>
						)}
					</div>
				)}

				{/* Experiencia */}
				{formData.experiencia && (
					<div className="mb-6">
						<h3 className="flex items-center text-lg font-semibold text-gray-800 mb-3 border-b border-gray-100 pb-2">
							<BriefcaseIcon className="h-5 w-5 mr-2 text-blue-600" />
							Experiencia Laboral
						</h3>
						<div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
							{formData.experiencia}
						</div>
					</div>
				)}

				{/* Educación */}
				{formData.educacion && (
					<div className="mb-6">
						<h3 className="flex items-center text-lg font-semibold text-gray-800 mb-3 border-b border-gray-100 pb-2">
							<AcademicCapIcon className="h-5 w-5 mr-2 text-green-600" />
							Educación
						</h3>
						<div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
							{formData.educacion}
						</div>
					</div>
				)}

				{/* Habilidades */}
				{formData.habilidades && (
					<div className="mb-6">
						<h3 className="text-lg font-semibold text-gray-800 mb-3 border-b border-gray-100 pb-2">
							Habilidades Técnicas
						</h3>
						<div className="text-sm text-gray-700">
							{formData.habilidades.split(",").map((skill, index) => (
								<span
									key={index}
									className="inline-block bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs mr-2 mb-2"
								>
									{skill.trim()}
								</span>
							))}
						</div>
					</div>
				)}

				{/* Idiomas */}
				{formData.idiomas && (
					<div className="mb-6">
						<h3 className="text-lg font-semibold text-gray-800 mb-3 border-b border-gray-100 pb-2">
							Idiomas
						</h3>
						<div className="text-sm text-gray-700">{formData.idiomas}</div>
					</div>
				)}

				{/* Certificaciones */}
				{formData.certificaciones && (
					<div className="mb-6">
						<h3 className="text-lg font-semibold text-gray-800 mb-3 border-b border-gray-100 pb-2">
							Certificaciones
						</h3>
						<div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
							{formData.certificaciones}
						</div>
					</div>
				)}

				{/* Proyectos */}
				{formData.proyectos && (
					<div className="mb-6">
						<h3 className="text-lg font-semibold text-gray-800 mb-3 border-b border-gray-100 pb-2">
							Proyectos Destacados
						</h3>
						<div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
							{formData.proyectos}
						</div>
					</div>
				)}

				{/* Mensaje si no hay contenido profesional aún */}
				{!formData.titulo &&
					!formData.resumen &&
					!formData.experiencia &&
					!formData.educacion &&
					!formData.habilidades &&
					!formData.idiomas &&
					!formData.certificaciones &&
					!formData.proyectos && (
						<div className="text-center text-gray-400 mt-6">
							Agrega tu información profesional para ver más detalles en la
							vista previa.
						</div>
					)}
			</div>
		</div>
	);
};
