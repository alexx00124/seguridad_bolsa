export const gatewayErrors = {
	SESSION_REQUIRED: {
		code: "SESSION_REQUIRED",
		message: "Se requiere una sesion valida para acceder a este recurso.",
		httpStatus: 401,
	},
	SESSION_INVALID: {
		code: "SESSION_INVALID",
		message: "La sesion no es valida o ha expirado.",
		httpStatus: 401,
	},
	INSECURE_TRANSPORT: {
		code: "INSECURE_TRANSPORT",
		message: "Debes usar HTTPS para acceder a este servicio.",
		httpStatus: 403,
	},
	ROUTE_NOT_FOUND: {
		code: "ROUTE_NOT_FOUND",
		message: "Ruta no encontrada en el gateway.",
		httpStatus: 404,
	},
	UPSTREAM_UNAVAILABLE: {
		code: "UPSTREAM_UNAVAILABLE",
		message: "Error comunicando con el servicio solicitado.",
		httpStatus: 502,
	},
};

export const buildError = (errorKey, details = null) => {
	const base = gatewayErrors[errorKey] || gatewayErrors.UPSTREAM_UNAVAILABLE;
	return {
		code: base.code,
		message: base.message,
		httpStatus: base.httpStatus,
		details,
	};
};
