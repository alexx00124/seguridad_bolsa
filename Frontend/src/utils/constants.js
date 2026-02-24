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

const parseMsConfig = (value, fallback) => {
	const parsed = Number.parseInt(value ?? "", 10);
	return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const AUTH_SESSION_CONFIG = {
	INACTIVITY_TIMEOUT_MS: parseMsConfig(
		import.meta.env.VITE_INACTIVITY_TIMEOUT_MS,
		30 * 60 * 1000,
	),
	WARNING_TIME_MS: parseMsConfig(
		import.meta.env.VITE_INACTIVITY_WARNING_MS,
		2 * 60 * 1000,
	),
};

export const AUTH_LOGOUT_REASONS = {
	INACTIVITY: "inactivity",
	MANUAL: "logout",
};

export const STUDENT_SUBTYPES = {
	ACTIVO: "ACTIVO",
	EGRESADO: "EGRESADO",
};

export const SESSION_CONTRACT = {
	FIELDS: {
		IS_AUTHENTICATED: "isAuthenticated",
		SUBTYPE: "subtipo",
		EXPIRES_AT: "expiresAt",
	},
	DEFAULT: {
		isAuthenticated: false,
		subtipo: null,
		expiresAt: null,
	},
};

export const DASHBOARD_SECTIONS = {
	PROFILE: "profile",
	JOBS: "jobs",
	AI: "ai",
};

const DEFAULT_DASHBOARD_POLICY = {
	defaultSection: DASHBOARD_SECTIONS.PROFILE,
	allowedSections: [DASHBOARD_SECTIONS.PROFILE, DASHBOARD_SECTIONS.JOBS],
};

const DASHBOARD_POLICY_BY_SUBTYPE = {
	[STUDENT_SUBTYPES.ACTIVO]: {
		defaultSection: DASHBOARD_SECTIONS.PROFILE,
		allowedSections: [
			DASHBOARD_SECTIONS.PROFILE,
			DASHBOARD_SECTIONS.JOBS,
			DASHBOARD_SECTIONS.AI,
		],
	},
	[STUDENT_SUBTYPES.EGRESADO]: {
		defaultSection: DASHBOARD_SECTIONS.JOBS,
		allowedSections: [DASHBOARD_SECTIONS.PROFILE, DASHBOARD_SECTIONS.JOBS],
	},
};

const normalizeSubtype = (value) => {
	if (typeof value !== "string") return null;
	const normalized = value.trim().toUpperCase();
	return normalized || null;
};

const pickSubtypeSource = (source) => {
	if (!source || typeof source !== "object") return null;
	if (source.subtipoEstudiante) return source.subtipoEstudiante;
	if (source.subtipo) return source.subtipo;
	if (source.studentSubtype) return source.studentSubtype;
	if (source.user && typeof source.user === "object") {
		return pickSubtypeSource(source.user);
	}
	if (source.data && typeof source.data === "object") {
		return pickSubtypeSource(source.data);
	}
	return null;
};

const pickExpiresAtSource = (source) => {
	if (!source || typeof source !== "object") return null;
	if (source.expiresAt) return source.expiresAt;
	if (source.sessionExpiresAt) return source.sessionExpiresAt;
	if (source.session?.expiresAt) return source.session.expiresAt;
	if (source.user && typeof source.user === "object") {
		return pickExpiresAtSource(source.user);
	}
	if (source.data && typeof source.data === "object") {
		return pickExpiresAtSource(source.data);
	}
	return null;
};

export const extractStudentSubtype = (source) =>
	normalizeSubtype(pickSubtypeSource(source));

export const extractSessionExpiresAt = (source) => {
	const value = pickExpiresAtSource(source);
	if (!value) return null;
	const parsed = new Date(value);
	return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
};

export const buildSessionContract = ({
	source = null,
	isAuthenticated = false,
}) => ({
	isAuthenticated,
	subtipo: extractStudentSubtype(source),
	expiresAt: extractSessionExpiresAt(source),
});

const getPolicyForSubtype = (subtype) => {
	const normalizedSubtype = normalizeSubtype(subtype);
	if (!normalizedSubtype) return DEFAULT_DASHBOARD_POLICY;
	return (
		DASHBOARD_POLICY_BY_SUBTYPE[normalizedSubtype] || DEFAULT_DASHBOARD_POLICY
	);
};

export const getAllowedDashboardSections = (subtype) =>
	getPolicyForSubtype(subtype).allowedSections;

export const isDashboardSectionAllowed = (subtype, section) =>
	getAllowedDashboardSections(subtype).includes(section);

export const getDefaultDashboardRouteBySubtype = (subtype) => {
	const { defaultSection } = getPolicyForSubtype(subtype);
	return `/dashboard/${defaultSection}`;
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
