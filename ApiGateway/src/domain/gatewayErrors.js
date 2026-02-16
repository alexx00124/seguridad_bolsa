export const gatewayErrors = {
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
