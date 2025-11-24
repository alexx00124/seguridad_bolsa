import React, { createContext, useContext, useState, useEffect } from "react";
import { cookieService } from "../services/auth/cookieService";
import { authAPI } from "../services/api/auth.api";
import { sessionStorageService } from "../services/utils/sessionStorageService";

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
	const [isCheckingAuth, setIsCheckingAuth] = useState(false); // Flag para evitar llamadas concurrentes

	useEffect(() => {
		checkAuthStatus();
	}, []);

	const checkAuthStatus = async () => {
		// Evitar llamadas concurrentes
		if (isCheckingAuth) {
			return;
		}

		setIsCheckingAuth(true);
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
				setIsCheckingAuth(false);
				return;
			}

			// Si no hay cache válido, verificar token
			const token = cookieService.getPermanentToken();

			if (token && token !== "undefined") {
				const userData = await authAPI.getMe();
				setUser(userData);

				// Verificar que tenga ambas autenticaciones completas
				const hasGoogleAuth = Boolean(userData.googleAuthCompleted);
				const hasGoogleDrive = Boolean(userData.googleDriveLinked);
				const bothCompleted = Boolean(userData.bothGoogleAuthsCompleted);

				// Considerar autenticado si:
				// 1. Tiene el flag bothCompleted del backend, O
				// 2. Tiene ambas autenticaciones individuales, O
				// 3. Tiene token válido (para mantener sesión en recargas)
				const isUserAuthenticated =
					bothCompleted || (hasGoogleAuth && hasGoogleDrive) || Boolean(token);
				setIsAuthenticated(isUserAuthenticated);

				// Verificar si el usuario necesita configurar contraseña
				const needsSetup = userData.needsPasswordSetup || false;
				setNeedsPasswordSetup(needsSetup);

				// Guardar en cache para futuras consultas
				sessionStorageService.setUserData(userData);
				sessionStorageService.setAuthStatus(isUserAuthenticated, needsSetup);

				// Guardar device fingerprint si está disponible
				if (userData.deviceFingerprint) {
					sessionStorageService.setDeviceFingerprint(
						userData.deviceFingerprint,
					);
				}
			} else {
				setIsAuthenticated(false);
				setUser(null);
				setNeedsPasswordSetup(false);
				cookieService.clearTokens();
				sessionStorageService.clearAll();
			}
		} catch (error) {
			setIsAuthenticated(false);
			setUser(null);
			setNeedsPasswordSetup(false);
			cookieService.clearTokens();
			sessionStorageService.clearAll();
		} finally {
			setLoading(false);
			setIsCheckingAuth(false);
		}
	};

	// Función genérica para manejar respuesta de login
	const handleLoginResponse = async (response) => {
		// Verificar diferentes posibles nombres de campos según la nueva estructura del backend
		const permanentToken =
			response.permanentToken ||
			response.accessToken ||
			response.access_token ||
			response.token;
		const deviceFingerprint = response.deviceFingerprint;
		const userData = response.user || response.data || response;

		if (!permanentToken) {
			throw new Error("No se recibió permanentToken del backend");
		}

		// Probar cookies antes de guardar
		const cookieTestResult = cookieService.testCookies();

		if (!cookieTestResult) {
			throw new Error("Las cookies no están funcionando en este navegador");
		}

		// Usar el nuevo método para tokens permanentes
		cookieService.setPermanentToken(permanentToken);

		// Verificar inmediatamente que se guardó
		const savedToken = cookieService.getPermanentToken();

		if (!savedToken) {
			throw new Error("Error al guardar el token en cookies");
		}

		setUser(userData);
		setIsAuthenticated(true);
		const needsSetup = userData.needsPasswordSetup || false;
		setNeedsPasswordSetup(needsSetup);

		// Guardar en cache para mejorar rendimiento
		sessionStorageService.setUserData(userData);
		sessionStorageService.setAuthStatus(true, needsSetup);

		// Guardar device fingerprint si está disponible
		if (deviceFingerprint) {
			sessionStorageService.setDeviceFingerprint(deviceFingerprint);
		}

		// Limpiar cache de doble autenticación para forzar nueva verificación
		sessionStorageService.clearDoubleAuthStatus();

		return { success: true };
	};

	// Login con Google (mantener compatibilidad)
	const loginWithGoogle = async (googleToken) => {
		try {
			const response = await authAPI.loginWithGoogle(googleToken);
			return await handleLoginResponse(response);
		} catch (error) {
			throw error;
		}
	};

	// Nuevo login con email y contraseña
	const loginWithEmail = async (email, password) => {
		try {
			const response = await authAPI.loginWithEmail(email, password);
			return await handleLoginResponse(response);
		} catch (error) {
			throw error;
		}
	};

	// Mantener función login para compatibilidad (delegará a loginWithGoogle)
	const login = async (googleToken) => {
		return await loginWithGoogle(googleToken);
	};

	const logout = async () => {
		try {
			await authAPI.logout();
			cookieService.clearTokens();
			sessionStorageService.clearAll();
			setUser(null);
			setIsAuthenticated(false);
			setNeedsPasswordSetup(false);
		} catch (error) {
			// Limpiar datos locales incluso si falla la llamada al backend
			cookieService.clearTokens();
			sessionStorageService.clearAll();
			setUser(null);
			setIsAuthenticated(false);
			setNeedsPasswordSetup(false);
		}
	};

	const value = {
		user,
		loading,
		isAuthenticated,
		needsPasswordSetup,
		login, // Mantener para compatibilidad
		loginWithGoogle,
		loginWithEmail, // Nueva función
		logout,
		checkAuthStatus,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
