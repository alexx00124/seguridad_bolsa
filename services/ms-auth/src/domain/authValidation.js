const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = new Set(["ESTUDIANTE", "FUNCIONARIO"]);
const SUBTIPOS = new Set(["ACTIVO", "EGRESADO"]);
const DOCUMENTOS = new Set(["CC", "CE", "TI", "PAS"]);

export const validateRegisterPayload = (payload) => {
	const details = {};

	if (!payload?.email || !EMAIL_REGEX.test(payload.email)) {
		details.email = "Correo invalido.";
	}
	if (!payload?.password || payload.password.length < 8) {
		details.password = "La contrasenia debe tener al menos 8 caracteres.";
	}
	if (!payload?.rol || !ROLES.has(payload.rol)) {
		details.rol = "Rol invalido. Use ESTUDIANTE o FUNCIONARIO.";
	}
	if (!payload?.tipoDocumento || !DOCUMENTOS.has(payload.tipoDocumento)) {
		details.tipoDocumento = "Tipo de documento invalido.";
	}
	if (!payload?.numeroDocumento) {
		details.numeroDocumento = "Numero de documento es requerido.";
	}
	if (!payload?.primerNombre || !payload.primerNombre.trim()) {
		details.primerNombre = "Primer nombre es requerido.";
	}
	if (!payload?.primerApellido || !payload.primerApellido.trim()) {
		details.primerApellido = "Primer apellido es requerido.";
	}

	if (payload?.rol === "ESTUDIANTE") {
		if (!payload?.subtipoEstudiante || !SUBTIPOS.has(payload.subtipoEstudiante)) {
			details.subtipoEstudiante = "Subtipo de estudiante invalido.";
		}
	} else if (payload?.subtipoEstudiante) {
		details.subtipoEstudiante = "Subtipo de estudiante solo aplica para ESTUDIANTE.";
	}

	return Object.keys(details).length ? details : null;
};

export const validateForgotPasswordPayload = (payload) => {
	const details = {};
	if (!payload?.email || !EMAIL_REGEX.test(payload.email)) {
		details.email = "Correo invalido.";
	}
	return Object.keys(details).length ? details : null;
};

export const validateResetPasswordPayload = (payload) => {
	const details = {};
	if (!payload?.token || typeof payload.token !== "string") {
		details.token = "Token requerido.";
	}
	if (!payload?.password || payload.password.length < 8) {
		details.password = "La contrasenia debe tener al menos 8 caracteres.";
	}
	return Object.keys(details).length ? details : null;
};

export const validateLoginPayload = (payload) => {
	const details = {};
	if (!payload?.email || !EMAIL_REGEX.test(payload.email)) {
		details.email = "Correo invalido.";
	}
	if (!payload?.password) {
		details.password = "Contrasenia requerida.";
	}
	return Object.keys(details).length ? details : null;
};
