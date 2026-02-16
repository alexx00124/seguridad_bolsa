export const validateMatchingPayload = (payload) => {
	const details = {};

	if (!payload?.hojaVidaId) {
		details.hojaVidaId = "hojaVidaId es requerido.";
	}
	if (!payload?.trabajoId) {
		details.trabajoId = "trabajoId es requerido.";
	}
	if (payload?.puntaje === undefined || payload?.puntaje === null) {
		details.puntaje = "puntaje es requerido.";
	} else if (Number.isNaN(Number(payload.puntaje))) {
		details.puntaje = "puntaje debe ser numerico.";
	}

	return Object.keys(details).length ? details : null;
};
