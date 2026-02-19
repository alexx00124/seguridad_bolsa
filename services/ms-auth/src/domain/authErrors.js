export const authErrors = {
	EMAIL_ALREADY_EXISTS: {
		code: "EMAIL_ALREADY_EXISTS",
		message: "El correo ya esta registrado.",
		httpStatus: 409,
	},
	INVALID_CREDENTIALS: {
		code: "INVALID_CREDENTIALS",
		message: "Credenciales invalidas.",
		httpStatus: 401,
	},
	SESSION_REQUIRED: {
		code: "SESSION_REQUIRED",
		message: "Se requiere un session_id en el header Authorization.",
		httpStatus: 401,
	},
	SESSION_NOT_FOUND: {
		code: "SESSION_NOT_FOUND",
		message: "La sesion no existe.",
		httpStatus: 401,
	},
	SESSION_EXPIRED: {
		code: "SESSION_EXPIRED",
		message: "La sesion expiro o fue revocada.",
		httpStatus: 401,
	},
	SESSION_INACTIVE: {
		code: "SESSION_INACTIVE",
		message: "La sesion fue cerrada por inactividad.",
		httpStatus: 401,
	},
	USER_NOT_FOUND: {
		code: "USER_NOT_FOUND",
		message: "El usuario no existe.",
		httpStatus: 404,
	},
	INVALID_PAYLOAD: {
		code: "INVALID_PAYLOAD",
		message: "El payload es invalido.",
		httpStatus: 400,
	},
	INVALID_ROLE: {
		code: "INVALID_ROLE",
		message: "El rol es invalido.",
		httpStatus: 400,
	},
	INVALID_DOCUMENT_TYPE: {
		code: "INVALID_DOCUMENT_TYPE",
		message: "El tipo de documento es invalido.",
		httpStatus: 400,
	},
	INVALID_SUBTIPO_ESTUDIANTE: {
		code: "INVALID_SUBTIPO_ESTUDIANTE",
		message: "El subtipo de estudiante es invalido.",
		httpStatus: 400,
	},
	INVALID_RESET_TOKEN: {
		code: "INVALID_RESET_TOKEN",
		message: "El token de recuperacion es invalido o ha expirado.",
		httpStatus: 400,
	},
	ACCOUNT_LOCKED: {
		code: "ACCOUNT_LOCKED",
		message: "Cuenta bloqueada temporalmente por múltiples intentos fallidos. Intenta de nuevo en 15 minutos.",
		httpStatus: 423,
	},
};

export const buildError = (errorKey, details = null) => {
	const base = authErrors[errorKey] || authErrors.INVALID_PAYLOAD;
	return {
		code: base.code,
		message: base.message,
		httpStatus: base.httpStatus,
		details,
	};
};
