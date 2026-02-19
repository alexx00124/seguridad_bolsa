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
import { ROUTES } from "../utils/constants";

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
	const isCheckingAuthRef = useRef(false);
	const navigate = useNavigate();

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
		navigate(ROUTES.AUTH, { state: { reason: "inactivity" } });
	}, [navigate]);

	const handleInactivityWarning = useCallback((minutesRemaining) => {
		setInactivityWarning(minutesRemaining);
	}, []);

	const handleActivityRestored = useCallback(() => {
		if (inactivityWarning) {
			setInactivityWarning(null);
		}
	}, [inactivityWarning]);

	useInactivityLogout({
		isAuthenticated,
		onLogout: handleInactivityLogout,
		onWarning: handleInactivityWarning,
		onActivityRestored: handleActivityRestored,
	});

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
				setUser(cachedUserData);
				setIsAuthenticated(cachedAuthStatus.isAuthenticated);
				setNeedsPasswordSetup(cachedAuthStatus.needsPasswordSetup);
				setLoading(false);
				return;
			}

			// Si no hay cache válido, validar sesión vía cookie HTTP-only
			const userData = await authAPI.getMe();
			setUser(userData.user || userData);

			const isUserAuthenticated = true;
			setIsAuthenticated(isUserAuthenticated);

			// Verificar si el usuario necesita configurar contraseña
			const needsSetup = userData.needsPasswordSetup || false;
			setNeedsPasswordSetup(needsSetup);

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
			sessionStorageService.clearAll();
		} finally {
			setLoading(false);
			isCheckingAuthRef.current = false;
		}
	}, []);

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

		sessionStorageService.setSessionId(sessionId);

		setUser(userData);
		setIsAuthenticated(true);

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
		} catch (_error) {
			// Limpiar datos locales incluso si falla la llamada al backend
			sessionStorageService.clearAll();
			setUser(null);
			setIsAuthenticated(false);
			setNeedsPasswordSetup(false);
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
		loginWithEmail,
		logout,
		checkAuthStatus,
		registerWithEmail,
		extendSession: handleActivityRestored,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
