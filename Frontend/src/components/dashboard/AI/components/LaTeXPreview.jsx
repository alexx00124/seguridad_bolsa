import React, { useState, useEffect } from "react";
import {
	DocumentTextIcon,
	EyeIcon,
	EyeSlashIcon,
	DocumentArrowDownIcon,
} from "@heroicons/react/24/outline";

export const LaTeXPreview = ({
	latexCode,
	onGeneratePDF,
	onDownloadPDF,
	loading,
	pdfBlob,
}) => {
	const [showLatex, setShowLatex] = useState(false);
	const [pdfUrl, setPdfUrl] = useState(null);

	useEffect(() => {
		if (pdfBlob) {
			// Crear URL del blob para preview
			const url = URL.createObjectURL(pdfBlob);
			setPdfUrl(url);

			// Cleanup al desmontar
			return () => {
				URL.revokeObjectURL(url);
			};
		}
	}, [pdfBlob]);

	const handleDownload = () => {
		if (pdfBlob) {
			const url = URL.createObjectURL(pdfBlob);
			const link = document.createElement("a");
			link.href = url;
			link.download = "curriculum-optimizado.pdf";
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			URL.revokeObjectURL(url);
		} else if (onDownloadPDF) {
			onDownloadPDF();
		}
	};

	return (
		<div className="bg-white rounded-lg shadow-md overflow-hidden">
			<div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
				<div className="flex items-center justify-between">
					<h3 className="text-lg font-medium text-gray-900 flex items-center">
						<DocumentTextIcon className="h-5 w-5 mr-2" />
						Vista Previa del Currículum
					</h3>
					<div className="flex space-x-2">
						<button
							onClick={() => setShowLatex(!showLatex)}
							className="inline-flex items-center px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-md transition-colors"
							title={showLatex ? "Ocultar código LaTeX" : "Ver código LaTeX"}
						>
							{showLatex ? (
								<>
									<EyeSlashIcon className="h-4 w-4 mr-1" />
									Ocultar LaTeX
								</>
							) : (
								<>
									<EyeIcon className="h-4 w-4 mr-1" />
									Ver LaTeX
								</>
							)}
						</button>
						{onGeneratePDF && (
							<button
								onClick={onGeneratePDF}
								disabled={loading || !latexCode}
								className="inline-flex items-center px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 rounded-md transition-colors"
							>
								<DocumentTextIcon className="h-4 w-4 mr-1" />
								{loading ? "Generando PDF..." : "Generar PDF"}
							</button>
						)}
						{(pdfBlob || onDownloadPDF) && (
							<button
								onClick={handleDownload}
								disabled={loading}
								className="inline-flex items-center px-4 py-2 text-sm text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400 rounded-md transition-colors"
							>
								<DocumentArrowDownIcon className="h-4 w-4 mr-1" />
								Descargar PDF
							</button>
						)}
					</div>
				</div>
			</div>

			<div className="p-6">
				{showLatex && latexCode && (
					<div className="mb-6">
						<h4 className="text-sm font-medium text-gray-700 mb-3">
							Código LaTeX:
						</h4>
						<div className="bg-gray-900 text-green-400 p-4 rounded-md overflow-x-auto">
							<pre className="text-sm font-mono whitespace-pre-wrap">
								{latexCode}
							</pre>
						</div>
					</div>
				)}

				{pdfUrl && (
					<div className="mb-6">
						<h4 className="text-sm font-medium text-gray-700 mb-3">
							Vista Previa del PDF:
						</h4>
						<div className="border border-gray-300 rounded-md overflow-hidden">
							<iframe
								src={pdfUrl}
								className="w-full h-96"
								title="Vista previa del currículum en PDF"
							/>
						</div>
					</div>
				)}

				{!latexCode && !pdfUrl && (
					<div className="text-center py-12">
						<DocumentTextIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
						<h3 className="text-lg font-medium text-gray-900 mb-2">
							No hay vista previa disponible
						</h3>
						<p className="text-gray-600">
							Completa tu información y genera el currículum para ver la vista
							previa.
						</p>
					</div>
				)}
			</div>
		</div>
	);
};
