const PASSWORD_REQUIREMENTS = {
	minLength: 8,
	hasUpperCase: /[A-Z]/,
	hasLowerCase: /[a-z]/,
	hasNumber: /[0-9]/,
	hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
};

export const validatePassword = (password) => {
	const errors = [];

	if (!password || password.length < PASSWORD_REQUIREMENTS.minLength) {
		errors.push("Al menos 8 caracteres");
	}
	if (!PASSWORD_REQUIREMENTS.hasUpperCase.test(password || "")) {
		errors.push("Una mayuscula");
	}
	if (!PASSWORD_REQUIREMENTS.hasLowerCase.test(password || "")) {
		errors.push("Una minuscula");
	}
	if (!PASSWORD_REQUIREMENTS.hasNumber.test(password || "")) {
		errors.push("Un numero");
	}
	if (!PASSWORD_REQUIREMENTS.hasSpecialChar.test(password || "")) {
		errors.push("Un caracter especial (!@#$%^&*()_+-=[]{}etc)");
	}

	return {
		isValid: errors.length === 0,
		errors,
	};
};

export const getPasswordRequirements = () => [
	{
		key: "minLength",
		label: "Al menos 8 caracteres",
		test: (p) => p.length >= 8,
	},
	{
		key: "uppercase",
		label: "Una mayuscula (A-Z)",
		test: (p) => PASSWORD_REQUIREMENTS.hasUpperCase.test(p),
	},
	{
		key: "lowercase",
		label: "Una minuscula (a-z)",
		test: (p) => PASSWORD_REQUIREMENTS.hasLowerCase.test(p),
	},
	{
		key: "number",
		label: "Un numero (0-9)",
		test: (p) => PASSWORD_REQUIREMENTS.hasNumber.test(p),
	},
	{
		key: "special",
		label: "Un caracter especial",
		test: (p) => PASSWORD_REQUIREMENTS.hasSpecialChar.test(p),
	},
];
