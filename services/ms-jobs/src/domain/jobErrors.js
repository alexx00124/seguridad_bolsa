export const jobErrors = {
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
	JOB_NOT_FOUND: {
		code: "JOB_NOT_FOUND",
		message: "Trabajo no encontrado.",
		httpStatus: 404,
	},
};

export const buildError = (errorKey, details = null) => {
	const base = jobErrors[errorKey] || jobErrors.INVALID_PAYLOAD;
	return {
		code: base.code,
		message: base.message,
		httpStatus: base.httpStatus,
		details,
	};
};
