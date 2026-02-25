export const cvErrors = {
	SESSION_REQUIRED: {
		code: "SESSION_REQUIRED",
		message: "Se requiere un session_id en el header Authorization.",
		httpStatus: 401,
	},
	SESSION_INVALID: {
		code: "SESSION_INVALID",
		message: "La sesion no existe o esta expirada.",
		httpStatus: 401,
	},
	INVALID_PAYLOAD: {
		code: "INVALID_PAYLOAD",
		message: "El payload es invalido.",
		httpStatus: 400,
	},
	INVALID_STATE: {
		code: "INVALID_STATE",
		message: "El estado es invalido.",
		httpStatus: 400,
	},
	INVALID_VISIBILITY: {
		code: "INVALID_VISIBILITY",
		message: "La visibilidad es invalida.",
		httpStatus: 400,
	},
	CV_NOT_FOUND: {
		code: "CV_NOT_FOUND",
		message: "Hoja de vida no encontrada.",
		httpStatus: 404,
	},
	CV_NOT_READY: {
		code: "CV_NOT_READY",
		message: "La hoja de vida no cumple los requisitos para LISTA.",
		httpStatus: 422,
	},
	FILE_REQUIRED: {
		code: "FILE_REQUIRED",
		message: "Debes adjuntar un archivo.",
		httpStatus: 400,
	},
	INVALID_FILE: {
		code: "INVALID_FILE",
		message: "El archivo no cumple los requisitos.",
		httpStatus: 400,
	},
	FILE_NOT_FOUND: {
		code: "FILE_NOT_FOUND",
		message: "Archivo no encontrado.",
		httpStatus: 404,
	},
	ATTACHMENT_NOT_FOUND: {
		code: "ATTACHMENT_NOT_FOUND",
		message: "Adjunto no encontrado.",
		httpStatus: 404,
	},
	PDF_GENERATION_FAILED: {
		code: "PDF_GENERATION_FAILED",
		message: "No se pudo generar el PDF.",
		httpStatus: 500,
	},
	CV_ANALYSIS_INVALID_SOURCE: {
		code: "CV_ANALYSIS_INVALID_SOURCE",
		message: "La fuente de analisis es invalida.",
		httpStatus: 400,
	},
	CV_ANALYSIS_NOT_FOUND: {
		code: "CV_ANALYSIS_NOT_FOUND",
		message: "Analisis de CV no encontrado.",
		httpStatus: 404,
	},
	CV_ANALYSIS_LIMIT_EXCEEDED: {
		code: "CV_ANALYSIS_LIMIT_EXCEEDED",
		message: "Se alcanzo el limite diario de analisis.",
		httpStatus: 429,
	},
	CV_ANALYSIS_IN_PROGRESS: {
		code: "CV_ANALYSIS_IN_PROGRESS",
		message: "Ya existe un analisis en proceso para esta fuente.",
		httpStatus: 409,
	},
	CV_PDF_NOT_FOUND: {
		code: "CV_PDF_NOT_FOUND",
		message: "No existe un PDF cargado para analizar.",
		httpStatus: 404,
	},
	CV_ANALYSIS_FAILED: {
		code: "CV_ANALYSIS_FAILED",
		message: "No fue posible completar el analisis de CV.",
		httpStatus: 500,
	},
};

export const buildError = (errorKey, details = null) => {
	const base = cvErrors[errorKey] || cvErrors.INVALID_PAYLOAD;
	return {
		code: base.code,
		message: base.message,
		httpStatus: base.httpStatus,
		details,
	};
};
