import { useState, useCallback } from "react";
import { iaCurriculumAPI } from "../api/ia-curriculum.api";
import { profileAPI } from "../../Profile/api/profile.api";
import { useAuth } from "../../../../context/AuthContextt";

export const useIACurriculum = () => {
	const { user } = useAuth();
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const [recommendations, setRecommendations] = useState({});
	const [latexCode, setLatexCode] = useState("");
	const [pdfBlob, setPdfBlob] = useState(null);
	const [profileData, setProfileData] = useState(null);

	// Obtener perfil del usuario
	const fetchProfile = useCallback(async () => {
		try {
			const response = await profileAPI.getProfile();
			// Extracción robusta (maneja varias formas de respuesta del backend)
			const extractedProfile =
				response.perfil || response.data?.perfil || response.data || response;
			setProfileData(extractedProfile);
			return extractedProfile;
		} catch (err) {
			console.error("Error fetching profile:", err);
			return null;
		}
	}, []);

	// Obtener recomendación para un campo específico
	const getFieldRecommendation = useCallback(
		async (fieldName, fieldValue = "", allFields = {}) => {
			setLoading(true);
			setError(null);

			try {
				const response = await iaCurriculumAPI.recommendField(
					fieldName,
					fieldValue,
					allFields,
				);

				if (response.success) {
					setRecommendations((prev) => ({
						...prev,
						[fieldName]: response.data,
					}));
					return response.data;
				} else {
					throw new Error(response.message || "Error al obtener recomendación");
				}
			} catch (err) {
				const errorMessage =
					err.response?.data?.message ||
					err.message ||
					"Error al obtener recomendación de IA";
				setError(errorMessage);
				return null;
			} finally {
				setLoading(false);
			}
		},
		[],
	);

	// Generar código LaTeX
	const generateLatex = useCallback(
		async (targetJob = "", keywords = [], customData = null) => {
			setLoading(true);
			setError(null);

			try {
				const curriculumData = customData || profileData;
				const response = await iaCurriculumAPI.generateLatex(
					curriculumData,
					targetJob,
					keywords,
				);

				if (response.success) {
					setLatexCode(response.data.latexCode || response.data);
					return response.data;
				} else {
					throw new Error(response.message || "Error al generar LaTeX");
				}
			} catch (err) {
				const errorMessage =
					err.response?.data?.message ||
					err.message ||
					"Error al generar código LaTeX";
				setError(errorMessage);
				return null;
			} finally {
				setLoading(false);
			}
		},
		[profileData],
	);

	// Generar PDF
	const generatePDF = useCallback(
		async (
			targetJob = "",
			keywords = [],
			customData = null,
			customLatex = "",
		) => {
			setLoading(true);
			setError(null);

			try {
				const curriculumData = customData || profileData;
				const latexToUse = customLatex || latexCode;

				const blob = await iaCurriculumAPI.generatePDF(
					curriculumData,
					targetJob,
					keywords,
					latexToUse,
				);

				setPdfBlob(blob);
				return blob;
			} catch (err) {
				const errorMessage =
					err.response?.data?.message || err.message || "Error al generar PDF";
				setError(errorMessage);
				return null;
			} finally {
				setLoading(false);
			}
		},
		[profileData, latexCode],
	);

	// Descargar PDF
	const downloadPDF = useCallback(
		async (fileName = "curriculum-optimizado.pdf") => {
			if (!user?.id) {
				setError("Usuario no encontrado");
				return false;
			}

			setLoading(true);
			setError(null);

			try {
				await iaCurriculumAPI.downloadPDFFile(user.id, fileName);
				return true;
			} catch (err) {
				const errorMessage =
					err.response?.data?.message ||
					err.message ||
					"Error al descargar PDF";
				setError(errorMessage);
				return false;
			} finally {
				setLoading(false);
			}
		},
		[user?.id],
	);

	// Eliminar currículum generado
	const deleteCurriculum = useCallback(async () => {
		setLoading(true);
		setError(null);

		try {
			const response = await iaCurriculumAPI.deleteCurriculum();

			if (response.success) {
				setLatexCode("");
				setPdfBlob(null);
				return true;
			} else {
				throw new Error(response.message || "Error al eliminar currículum");
			}
		} catch (err) {
			const errorMessage =
				err.response?.data?.message ||
				err.message ||
				"Error al eliminar currículum";
			setError(errorMessage);
			return false;
		} finally {
			setLoading(false);
		}
	}, []);

	// Limpiar estado
	const clearState = useCallback(() => {
		setRecommendations({});
		setLatexCode("");
		setPdfBlob(null);
		setError(null);
	}, []);

	// Limpiar error
	const clearError = useCallback(() => {
		setError(null);
	}, []);

	return {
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
		deleteCurriculum,
		clearState,
		clearError,
	};
};
