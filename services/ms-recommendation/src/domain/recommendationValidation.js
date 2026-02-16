export const validateRecommendationPayload = (payload) => {
	const details = {};

	if (!payload?.analisisCoincidenciaId) {
		details.analisisCoincidenciaId = "analisisCoincidenciaId es requerido.";
	}
	if (!payload?.planEstudio) {
		details.planEstudio = "planEstudio es requerido.";
	}
	if (payload?.duracionSemanas && Number.isNaN(Number(payload.duracionSemanas))) {
		details.duracionSemanas = "duracionSemanas debe ser numerico.";
	}

	return Object.keys(details).length ? details : null;
};
