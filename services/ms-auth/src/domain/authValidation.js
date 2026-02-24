const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = new Set(["ESTUDIANTE", "FUNCIONARIO"]);
const SUBTIPOS = new Set(["ACTIVO", "EGRESADO"]);
const DOCUMENTOS = new Set(["CC", "CE", "TI", "PAS"]);

const PASSWORD_REQUIREMENTS = {
	minLength: 8,
	hasUpperCase: /[A-Z]/,
	hasLowerCase: /[a-z]/,
	hasNumber: /[0-9]/,
	hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
};

export const validatePassword = (password) => {
	if (!password || password.length < PASSWORD_REQUIREMENTS.minLength) {
		return "La contraseña debe tener al menos 8 caracteres.";
	}
	if (!PASSWORD_REQUIREMENTS.hasUpperCase.test(password)) {
		return "La contraseña debe contener al menos una mayuscula.";
	}
	if (!PASSWORD_REQUIREMENTS.hasLowerCase.test(password)) {
		return "La contraseña debe contener al menos una minuscula.";
	}
	if (!PASSWORD_REQUIREMENTS.hasNumber.test(password)) {
		return "La contraseña debe contener al menos un numero.";
	}
	if (!PASSWORD_REQUIREMENTS.hasSpecialChar.test(password)) {
		return "La contraseña debe contener al menos un caracter especial (!@#$%^&*()_+-=[]{}etc).";
	}
	return null;
};

export const validateRegisterPayload = (payload) => {
	const details = {};

	if (!payload?.email || !EMAIL_REGEX.test(payload.email)) {
		details.email = "Correo invalido.";
	}
	const passwordError = validatePassword(payload?.password);
	if (passwordError) {
		details.password = passwordError;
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
	if (payload?.aceptoTerminos !== true) {
		details.aceptoTerminos = "Debes aceptar los terminos y condiciones.";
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
	const passwordError = validatePassword(payload?.password);
	if (passwordError) {
		details.password = passwordError;
	}
	if (!payload?.confirmPassword) {
		details.confirmPassword = "Confirmacion de contraseña requerida.";
	}
	if (
		payload?.password &&
		payload?.confirmPassword &&
		payload.password !== payload.confirmPassword
	) {
		details.confirmPassword = "Las contraseñas no coinciden.";
	}
	return Object.keys(details).length ? details : null;
};

export const validateLoginPayload = (payload) => {
	const details = {};
	if (!payload?.email || !EMAIL_REGEX.test(payload.email)) {
		details.email = "Correo invalido.";
	}
	if (!payload?.password) {
		details.password = "Contraseña requerida.";
	}
	return Object.keys(details).length ? details : null;
};
