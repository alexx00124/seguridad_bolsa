import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../../hooks/useAuth.js";
import { uploadsAPI } from "../api/uploads.api.js";

const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = [
	"application/pdf",
	"image/png",
	"image/jpeg",
	"image/jpg",
	"image/webp",
];

export const useCvAttachments = () => {
	const { user } = useAuth();
	const userId = useMemo(() => user?.data?.id || user?.id || null, [user]);
	const [attachments, setAttachments] = useState([]);
	const [loading, setLoading] = useState(true);
	const [uploading, setUploading] = useState(false);
	const [error, setError] = useState(null);

	const fetchAttachments = useCallback(async () => {
		if (!userId) {
			setAttachments([]);
			setLoading(false);
			return;
		}

		try {
			setLoading(true);
			setError(null);
			const response = await uploadsAPI.listAttachments();
			setAttachments(response.attachments || []);
		} catch (err) {
			if (err.response?.status === 404) {
				setAttachments([]);
				setError(null);
			} else {
				const backendMessage =
					err.response?.data?.error?.details?.message ||
					err.response?.data?.error?.message;
				setError(backendMessage || "Error al cargar los adjuntos");
			}
		} finally {
			setLoading(false);
		}
	}, [userId]);

	useEffect(() => {
		fetchAttachments();
	}, [fetchAttachments]);

	const uploadAttachment = async (file, tipo) => {
		if (!file) {
			const message = "Debes seleccionar un archivo.";
			setError(message);
			return { success: false, error: message };
		}

		if (!ALLOWED_TYPES.includes(file.type)) {
			const message = "Formato no permitido. Usa PDF, PNG, JPG o WEBP.";
			setError(message);
			return { success: false, error: message };
		}

		if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
			const message = "El archivo supera el tamaño máximo permitido (10 MB).";
			setError(message);
			return { success: false, error: message };
		}

		setUploading(true);
		setError(null);
		try {
			const response = await uploadsAPI.uploadAttachment(file, tipo);
			await fetchAttachments();
			return { success: true, data: response };
		} catch (err) {
			const message =
				err.response?.data?.error?.details?.message ||
				err.response?.data?.error?.message ||
				"Error al subir el archivo";
			setError(message);
			return { success: false, error: message };
		} finally {
			setUploading(false);
		}
	};

	const deleteAttachment = async (attachmentId) => {
		try {
			await uploadsAPI.deleteAttachment(attachmentId);
			await fetchAttachments();
			return { success: true };
		} catch (err) {
			const message =
				err.response?.data?.error?.details?.message ||
				err.response?.data?.error?.message ||
				"Error al eliminar el adjunto";
			setError(message);
			return { success: false, error: message };
		}
	};

	const getAttachmentContent = async (attachmentId) => {
		return uploadsAPI.getAttachmentContent(attachmentId);
	};

	return {
		attachments,
		loading,
		uploading,
		error,
		fetchAttachments,
		uploadAttachment,
		deleteAttachment,
		getAttachmentContent,
		clearError: () => setError(null),
	};
};
