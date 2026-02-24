import { useState, useCallback } from "react";
import { uploadsAPI } from "../api/uploads.api";

export const useProfileImage = () => {
	const [uploading, setUploading] = useState(false);
	const [error, setError] = useState(null);

	// Subir imagen
	const uploadImage = useCallback(async (imageFile) => {
		setUploading(true);
		setError(null);

		try {
			const response = await uploadsAPI.uploadProfileImage(imageFile);
			return { success: true, data: response };
		} catch (err) {
			// Extraer mensaje de error del backend
			const backendError = err.response?.data?.error;
			let errorMsg = "Error al subir la imagen";

			if (backendError?.details?.message) {
				errorMsg = backendError.details.message;
			} else if (backendError?.message) {
				errorMsg = backendError.message;
			} else if (err.response?.data?.message) {
				errorMsg = err.response.data.message;
			}

			// Log solo para debugging, no mostrar al usuario errores técnicos
			if (err.response?.status !== 400) {
				console.error("Error al subir imagen:", err);
			}

			setError(errorMsg);
			return { success: false, error: errorMsg };
		} finally {
			setUploading(false);
		}
	}, []);

	// Eliminar imagen
	const deleteImage = useCallback(async () => {
		try {
			await uploadsAPI.deleteProfileImage();
			return { success: true };
		} catch (err) {
			const errorMsg =
				err.response?.data?.error?.message ||
				err.response?.data?.message ||
				"Error al eliminar la imagen";
			setError(errorMsg);
			return { success: false, error: errorMsg };
		}
	}, []);

	const clearError = useCallback(() => {
		setError(null);
	}, []);

	return {
		uploading,
		error,
		uploadImage,
		deleteImage,
		clearError,
	};
};
