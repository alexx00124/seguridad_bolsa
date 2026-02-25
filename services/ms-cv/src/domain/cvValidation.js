const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ESTADOS = new Set(["BORRADOR", "LISTA"]);
const ANALYSIS_SOURCES = new Set(["internal", "pdf"]);
const isBlank = (value) => value === null || value === undefined || String(value).trim() === "";

const normalizeReferences = (value) => {
	if (!value) {
		return [];
	}
	if (Array.isArray(value)) {
		return value;
	}
	if (typeof value === "object") {
		return [value];
	}
	return [];
};

export const validateCvPayload = (payload) => {
	const details = {};
	const emailContacto = payload?.emailContacto ?? payload?.correoElectronico;
	const telefono = payload?.telefono ?? payload?.phone;

	if (emailContacto && !EMAIL_REGEX.test(emailContacto)) {
		details.emailContacto = "Correo de contacto invalido.";
	}
	if (telefono && !/^\d{7,15}$/.test(String(telefono))) {
		details.telefono = "Telefono invalido.";
	}

	if (payload?.aniosExperiencia && Number.isNaN(Number(payload.aniosExperiencia))) {
		details.aniosExperiencia = "aniosExperiencia debe ser numerico.";
	}

	return Object.keys(details).length ? details : null;
};

export const validateCvEstadoPayload = (payload) => {
	const details = {};
	if (!payload?.estado || !ESTADOS.has(payload.estado)) {
		details.estado = "Estado invalido. Use BORRADOR o LISTA.";
	}
	return Object.keys(details).length ? details : null;
};

export const validateCvVisibilidadPayload = (payload) => {
	const details = {};
	if (typeof payload?.visibleEmpresas !== "boolean") {
		details.visibleEmpresas = "visibleEmpresas debe ser booleano.";
	}
	return Object.keys(details).length ? details : null;
};

export const validateCvRequired = (cv) => {
	const details = {};
	if (isBlank(cv?.primerNombre)) {
		details.primerNombre = "Primer nombre es requerido.";
	}
	if (isBlank(cv?.primerApellido)) {
		details.primerApellido = "Primer apellido es requerido.";
	}
	const datos = cv?.datosSensibles || {};
	if (isBlank(datos.tipoDocumento)) {
		details.tipoDocumento = "Tipo de documento es requerido.";
	}
	if (isBlank(datos.numeroDocumento)) {
		details.numeroDocumento = "Numero de documento es requerido.";
	}
	if (isBlank(cv?.emailContacto)) {
		details.emailContacto = "Correo de contacto es requerido.";
	}
	if (isBlank(cv?.telefono)) {
		details.telefono = "Telefono es requerido.";
	}
	if (isBlank(cv?.resumenProfesional)) {
		details.resumenProfesional = "Resumen profesional es requerido.";
	}
	if (isBlank(cv?.pais)) {
		details.pais = "Pais es requerido.";
	}
	if (isBlank(cv?.ciudad)) {
		details.ciudad = "Ciudad es requerida.";
	}
	if (isBlank(cv?.habilidades)) {
		details.habilidades = "Habilidades tecnicas son requeridas.";
	}
	const tieneExperiencia = Boolean(cv?.experiencia?.trim());
	const tieneEducacion = Boolean(cv?.educacion?.trim());
	if (!tieneExperiencia && !tieneEducacion) {
		details.trayectoria = "Debe incluir experiencia o educacion.";
	}
	const referencias = normalizeReferences(cv?.referenciasLaborales);
	if (!referencias.length) {
		details.referenciasLaborales = "Debe incluir al menos una referencia laboral.";
	} else {
		const primera = referencias[0] || {};
		if (isBlank(primera?.nombre)) {
			details.referenciaNombre = "Nombre de referencia es requerido.";
		}
		if (isBlank(primera?.apellido)) {
			details.referenciaApellido = "Apellido de referencia es requerido.";
		}
		const telefonoRef = primera?.telefono;
		if (isBlank(telefonoRef)) {
			details.referenciaTelefono = "Telefono de referencia es requerido.";
		} else if (!/^\d{10}$/.test(String(telefonoRef))) {
			details.referenciaTelefono = "Telefono de referencia invalido.";
		}
	}
	return Object.keys(details).length ? details : null;
};

export const validateCvReady = (cv) => {
	const details = validateCvRequired(cv) || {};
	return Object.keys(details).length ? details : null;
};

export const validateCvAnalysisPayload = (payload) => {
	const details = {};
	const source = String(payload?.source || "internal").toLowerCase();
	if (!ANALYSIS_SOURCES.has(source)) {
		details.source = "source debe ser internal o pdf.";
	}
	if (
		payload?.forceReanalyze !== undefined &&
		typeof payload.forceReanalyze !== "boolean"
	) {
		details.forceReanalyze = "forceReanalyze debe ser booleano.";
	}
	return Object.keys(details).length ? details : null;
};

export const normalizeAnalysisSource = (value) =>
	String(value || "internal").trim().toLowerCase();
