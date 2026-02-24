import { useMemo, useState } from "react";
import { useTheme } from "../../../../hooks/useTheme.jsx";
import { useCvAttachments } from "../hooks/useCvAttachments.js";

const ATTACHMENT_TYPES = [
	{ value: "CERTIFICACION", label: "Certificación" },
	{ value: "SOPORTE", label: "Soporte" },
];

const formatBytes = (bytes) => {
	if (!Number.isFinite(bytes)) {
		return "-";
	}
	if (bytes === 0) {
		return "0 B";
	}
	const units = ["B", "KB", "MB", "GB"];
	const index = Math.floor(Math.log(bytes) / Math.log(1024));
	const value = bytes / 1024 ** index;
	return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
};

const formatDate = (value) => {
	if (!value) {
		return "-";
	}
	try {
		return new Intl.DateTimeFormat("es-CO", {
			dateStyle: "medium",
			timeStyle: "short",
		}).format(new Date(value));
	} catch {
		return value;
	}
};

const getActionLabel = (mime) => {
	if (!mime) {
		return "Abrir";
	}
	if (mime.includes("pdf") || mime.includes("image")) {
		return "Ver";
	}
	return "Descargar";
};

export const AttachmentsSection = () => {
	const {
		attachments,
		loading,
		uploading,
		error,
		uploadAttachment,
		deleteAttachment,
		getAttachmentContent,
		clearError,
	} = useCvAttachments();
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();
	const [tipo, setTipo] = useState("CERTIFICACION");
	const [processingId, setProcessingId] = useState(null);

	const summary = useMemo(() => {
		const total = attachments.length;
		const certificaciones = attachments.filter(
			(item) => item.tipo === "CERTIFICACION",
		).length;
		const soportes = attachments.filter(
			(item) => item.tipo === "SOPORTE",
		).length;
		return { total, certificaciones, soportes };
	}, [attachments]);

	const handleUpload = async (event) => {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (!file || uploading) {
			return;
		}
		clearError();
		await uploadAttachment(file, tipo);
	};

	const handleOpenAttachment = async (attachment) => {
		if (!attachment?.id || processingId) {
			return;
		}
		setProcessingId(attachment.id);
		try {
			const blob = await getAttachmentContent(attachment.id);
			if (!blob || blob.size === 0) {
				throw new Error("Archivo no disponible");
			}
			const resolvedType =
				blob.type || attachment.mime || "application/octet-stream";
			const blobToUse =
				blob.type === resolvedType
					? blob
					: new Blob([blob], { type: resolvedType });
			const url = URL.createObjectURL(blobToUse);
			window.open(url, "_blank", "noopener,noreferrer");
			setTimeout(() => URL.revokeObjectURL(url), 60000);
		} catch (err) {
			console.error("Error al abrir adjunto:", err);
		} finally {
			setProcessingId(null);
		}
	};

	const handleDeleteAttachment = async (attachment) => {
		if (!attachment?.id || processingId) {
			return;
		}
		const confirmed = window.confirm(
			"¿Confirmas que deseas eliminar este adjunto?",
		);
		if (!confirmed) {
			return;
		}
		setProcessingId(attachment.id);
		try {
			await deleteAttachment(attachment.id);
		} finally {
			setProcessingId(null);
		}
	};

	return (
		<div className="space-y-6">
			{error && (
				<div
					className={`p-4 rounded-lg ${isDark ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200"} border`}
				>
					<div className="flex items-start">
						<div className="flex-shrink-0">
							<svg
								className={`h-5 w-5 ${isDark ? "text-gray-300" : "text-gray-700"}`}
								viewBox="0 0 20 20"
								fill="currentColor"
							>
								<title>Error</title>
								<path
									fillRule="evenodd"
									d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
									clipRule="evenodd"
								/>
							</svg>
						</div>
						<div className="ml-3">
							<p className={`text-sm ${theme.text}`}>{error}</p>
						</div>
					</div>
				</div>
			)}

			<div
				className={`border ${theme.border} ${isDark ? "bg-gray-800" : "bg-gray-50"} rounded-lg p-4`}
			>
				<div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
					<div>
						<p className={`text-sm ${theme.textSecondary}`}>
							Adjuntos cargados: {summary.total}
						</p>
						<p className={`text-xs ${theme.textMuted}`}>
							Certificaciones: {summary.certificaciones} · Soportes:{" "}
							{summary.soportes}
						</p>
					</div>
					<div className="flex flex-col sm:flex-row gap-2">
						<select
							value={tipo}
							onChange={(event) => setTipo(event.target.value)}
							className={`px-3 py-2 text-sm rounded-md border ${theme.border} ${isDark ? "bg-gray-900 text-gray-100" : "bg-white text-gray-800"}`}
						>
							{ATTACHMENT_TYPES.map((item) => (
								<option key={item.value} value={item.value}>
									{item.label}
								</option>
							))}
						</select>
						<label
							className={`inline-flex items-center justify-center gap-2 px-3 py-2 shadow-sm text-sm leading-4 font-medium rounded-md border cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 transition-colors ${theme.button}`}
						>
							{uploading ? "Subiendo..." : "Subir adjunto"}
							<input
								type="file"
								className="sr-only"
								accept=".pdf,.png,.jpg,.jpeg,.webp"
								onChange={handleUpload}
								disabled={uploading}
							/>
						</label>
					</div>
				</div>
				<p className={`mt-3 text-xs ${theme.textMuted}`}>
					Formatos: PDF, PNG, JPG, WEBP · Tamaño máximo: 10MB
				</p>
			</div>

			<div className={`border ${theme.border} rounded-lg overflow-hidden`}>
				<div
					className={`${isDark ? "bg-gray-800" : "bg-gray-50"} px-4 py-3 border-b ${theme.border}`}
				>
					<h5 className={`text-sm font-medium ${theme.text}`}>
						Adjuntos cargados
					</h5>
				</div>
				<div
					className={`${isDark ? "bg-gray-900" : "bg-white"} divide-y ${theme.border}`}
				>
					{loading ? (
						<div className="p-4 text-sm text-gray-500">
							Cargando adjuntos...
						</div>
					) : attachments.length === 0 ? (
						<div className={`p-6 text-sm ${theme.textSecondary} text-center`}>
							No tienes adjuntos cargados todavía.
						</div>
					) : (
						attachments.map((attachment) => (
							<div
								key={attachment.id}
								className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
							>
								<div>
									<p className={`text-sm font-medium ${theme.text}`}>
										{attachment.archivoNombre || "Adjunto"}
									</p>
									<p className={`text-xs ${theme.textMuted}`}>
										{attachment.tipo} · {formatBytes(attachment.sizeBytes)} ·{" "}
										{formatDate(attachment.creadoEn)}
									</p>
								</div>
								<div className="flex flex-col sm:flex-row gap-2">
									<button
										type="button"
										onClick={() => handleOpenAttachment(attachment)}
										className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md border transition-colors ${theme.button}`}
										disabled={processingId === attachment.id}
									>
										{processingId === attachment.id
											? "Procesando..."
											: getActionLabel(attachment.mime)}
									</button>
									<button
										type="button"
										onClick={() => handleDeleteAttachment(attachment)}
										className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md border transition-colors ${theme.buttonDanger}`}
										disabled={processingId === attachment.id}
									>
										Eliminar
									</button>
								</div>
							</div>
						))
					)}
				</div>
			</div>
		</div>
	);
};
