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
			console.error("Error al subir imagen:", err);
			const errorMsg =
				err.response?.data?.message || "Error al subir la imagen";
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
				err.response?.data?.message || "Error al eliminar la imagen";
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
