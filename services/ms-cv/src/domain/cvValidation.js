const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateCvPayload = (payload) => {
	const details = {};

	if (payload?.emailContacto && !EMAIL_REGEX.test(payload.emailContacto)) {
		details.emailContacto = "Correo de contacto invalido.";
	}

	if (payload?.aniosExperiencia && Number.isNaN(Number(payload.aniosExperiencia))) {
		details.aniosExperiencia = "aniosExperiencia debe ser numerico.";
	}

	return Object.keys(details).length ? details : null;
};
