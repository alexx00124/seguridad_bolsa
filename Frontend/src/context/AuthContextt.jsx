import {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
	useRef,
} from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../services/api/auth.api";
import { sessionStorageService } from "../services/utils/sessionStorageService";
import { useInactivityLogout } from "../hooks/useInactivityLogout";
import { useTheme } from "../hooks/useTheme.jsx";
import {
	AUTH_LOGOUT_REASONS,
	AUTH_SESSION_CONFIG,
	ROUTES,
	SESSION_CONTRACT,
	buildSessionContract,
} from "../utils/constants";

const AuthContext = createContext();

export { AuthContext };

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth debe ser usado dentro de AuthProvider");
	}
	return context;
};

export const AuthProvider = ({ children }) => {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [needsPasswordSetup, setNeedsPasswordSetup] = useState(false);
	const [inactivityWarning, setInactivityWarning] = useState(null);
	const [sessionContract, setSessionContract] = useState(
		SESSION_CONTRACT.DEFAULT,
	);
	const isCheckingAuthRef = useRef(false);
	const navigate = useNavigate();
	const { setAccentProfile } = useTheme();

	const resolveAccentProfile = useCallback((source) => {
		if (!source || typeof source !== "object") {
			return "activo";
		}

		const role =
			typeof source.rol === "string" ? source.rol.trim().toUpperCase() : null;
		if (role === "FUNCIONARIO") {
			return "funcionario";
		}

		const subtypeCandidates = [
			source.subtipoEstudiante,
			source.subtipo,
			source.studentSubtype,
		];
		const subtype = subtypeCandidates.find(
			(value) => typeof value === "string",
		);
		if (subtype?.trim().toUpperCase() === "EGRESADO") {
			return "egresado";
		}

		return "activo";
	}, []);

	const handleInactivityLogout = useCallback(async () => {
		setInactivityWarning(null);
		try {
			await authAPI.logout();
		} catch (_error) {
			// Ignorar errores
		}
		sessionStorageService.clearAll();
		setUser(null);
		setIsAuthenticated(false);
		setNeedsPasswordSetup(false);
		setSessionContract(SESSION_CONTRACT.DEFAULT);
		setAccentProfile("activo");
		navigate(ROUTES.AUTH, {
			state: { reason: AUTH_LOGOUT_REASONS.INACTIVITY },
		});
	}, [navigate, setAccentProfile]);

	const handleInactivityWarning = useCallback((minutesRemaining) => {
		setInactivityWarning(minutesRemaining);
	}, []);

	const handleActivityRestored = useCallback(() => {
		if (inactivityWarning) {
			setInactivityWarning(null);
		}
	}, [inactivityWarning]);

	const { startTimers } = useInactivityLogout({
		isAuthenticated,
		onLogout: handleInactivityLogout,
		onWarning: handleInactivityWarning,
		onActivityRestored: handleActivityRestored,
		timeoutMs: AUTH_SESSION_CONFIG.INACTIVITY_TIMEOUT_MS,
		warningTimeMs: AUTH_SESSION_CONFIG.WARNING_TIME_MS,
	});

	const extendSession = useCallback(async () => {
		try {
			await authAPI.keepAlive();
		} catch (_error) {
			// Si falla keepAlive no forzamos logout aqui; el flujo natural de inactividad cubre ese caso.
		}

		handleActivityRestored();
		startTimers();
	}, [handleActivityRestored, startTimers]);

	// Función para revisar el estado de autenticación

	const checkAuthStatus = useCallback(async () => {
		// Evitar llamadas concurrentes
		if (isCheckingAuthRef.current) {
			return;
		}

		isCheckingAuthRef.current = true;
		setLoading(true);

		try {
			// Primero verificar si hay datos válidos en cache
			const cachedAuthStatus = sessionStorageService.getAuthStatus();
			const cachedUserData = sessionStorageService.getUserData();

			if (
				cachedAuthStatus &&
				cachedUserData &&
				cachedAuthStatus.isAuthenticated
			) {
				const cachedSessionContract = buildSessionContract({
					source: cachedUserData,
					isAuthenticated: true,
				});

				setUser(cachedUserData);
				setIsAuthenticated(cachedAuthStatus.isAuthenticated);
				setNeedsPasswordSetup(cachedAuthStatus.needsPasswordSetup);
				setSessionContract(cachedSessionContract);
				setAccentProfile(resolveAccentProfile(cachedUserData));
				setLoading(false);
				return;
			}

			// Si no hay cache válido, validar sesión vía cookie HTTP-only
			const userData = await authAPI.getMe();
			setUser(userData.user || userData);

			const isUserAuthenticated = true;
			setIsAuthenticated(isUserAuthenticated);
			setSessionContract(
				buildSessionContract({
					source: userData,
					isAuthenticated: isUserAuthenticated,
				}),
			);

			// Verificar si el usuario necesita configurar contraseña
			const needsSetup = userData.needsPasswordSetup || false;
			setNeedsPasswordSetup(needsSetup);
			setAccentProfile(resolveAccentProfile(userData.user || userData));

			// Guardar en cache para futuras consultas
			sessionStorageService.setUserData(userData);
			sessionStorageService.setAuthStatus(isUserAuthenticated, needsSetup);

			// Guardar device fingerprint si está disponible
			if (userData.deviceFingerprint) {
				sessionStorageService.setDeviceFingerprint(userData.deviceFingerprint);
			}
		} catch (error) {
			if (error.response?.status !== 401) {
				console.error("Error revisando estado de autenticación:", error);
			}
			setIsAuthenticated(false);
			setUser(null);
			setNeedsPasswordSetup(false);
			setSessionContract(SESSION_CONTRACT.DEFAULT);
			setAccentProfile("activo");
			sessionStorageService.clearAll();
		} finally {
			setLoading(false);
			isCheckingAuthRef.current = false;
		}
	}, [resolveAccentProfile, setAccentProfile]);

	useEffect(() => {
		checkAuthStatus();
	}, [checkAuthStatus]);

	// Función genérica para manejar respuesta de login
	const handleLoginResponse = async (response) => {
		const sessionId = response.sessionId;
		const deviceFingerprint = response.deviceFingerprint;
		const userData = response.user || response.data || response;

		if (!sessionId) {
			throw new Error("No se recibió sessionId del backend");
		}

		// Limpiar caché del usuario anterior antes de establecer el nuevo
		sessionStorageService.clearProfileCache();
		sessionStorageService.setSessionId(sessionId);

		setUser(userData);
		setIsAuthenticated(true);
		setSessionContract(
			buildSessionContract({
				source: response,
				isAuthenticated: true,
			}),
		);
		setAccentProfile(resolveAccentProfile(userData));

		const needsSetup = userData.needsPasswordSetup || false;
		setNeedsPasswordSetup(needsSetup);

		sessionStorageService.setUserData(userData);
		sessionStorageService.setAuthStatus(true, needsSetup);

		if (deviceFingerprint) {
			sessionStorageService.setDeviceFingerprint(deviceFingerprint);
		}

		return { success: true };
	};

	// Nuevo login con email y contraseña
	const loginWithEmail = async (payload) => {
		try {
			const response = await authAPI.loginWithEmail(payload);
			return await handleLoginResponse(response);
		} catch (error) {
			console.error("Error during email login:", error);
			throw error;
		}
	};

	const logout = async () => {
		try {
			await authAPI.logout();
			sessionStorageService.clearAll();
			setUser(null);
			setIsAuthenticated(false);
			setNeedsPasswordSetup(false);
			setSessionContract(SESSION_CONTRACT.DEFAULT);
			setAccentProfile("activo");
		} catch (_error) {
			// Limpiar datos locales incluso si falla la llamada al backend
			sessionStorageService.clearAll();
			setUser(null);
			setIsAuthenticated(false);
			setNeedsPasswordSetup(false);
			setSessionContract(SESSION_CONTRACT.DEFAULT);
			setAccentProfile("activo");
		}
	};

	//registerWithEmail
	const registerWithEmail = async (formData) => {
		try {
			const response = await authAPI.registerWithEmail(formData);
			return await handleLoginResponse(response);
		} catch (error) {
			console.error("Error during registration:", error);
			throw error;
		}
	};

	const value = {
		user,
		loading,
		isAuthenticated,
		needsPasswordSetup,
		inactivityWarning,
		sessionContract,
		studentSubtype: sessionContract.subtipo,
		loginWithEmail,
		logout,
		checkAuthStatus,
		registerWithEmail,
		extendSession,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
