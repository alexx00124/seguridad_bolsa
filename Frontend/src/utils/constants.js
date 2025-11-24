import { BASE_URL } from "../../config/axiosSetup";

export const API_BASE_URL = BASE_URL;

export const ROUTES = {
	HOME: "/",
	AUTH: "/auth",
	DASHBOARD: "/dashboard",
	PROFILE_SETUP: "/profile-setup",
	CURRICULUM: "/curriculum",
	SETUP_PASSWORD: "/setup-password",
	FORGOT_PASSWORD: "/forgot-password",
	RESET_PASSWORD: "/reset-password",
	ERROR: "/error",
};

export const DOCUMENT_TYPES = {
	CEDULA: "cedula",
	PASSPORT: "passport",
	LICENSE: "license",
};

export const FILE_TYPES = {
	PDF: "application/pdf",
	IMAGE: "image/*",
};

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Eliminar ONBOARDING_STEPS y ONBOARDING_STEP_NAMES completamente
