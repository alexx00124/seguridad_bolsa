class SessionStorageService {
	constructor() {
		this.prefix = "bolsa_empleo_";
		this.userKey = `${this.prefix}user_data`;
		this.authStatusKey = `${this.prefix}auth_status`;
		this.deviceFingerprintKey = `${this.prefix}device_fingerprint`;
		this.sessionKey = `${this.prefix}session_id`;
	}

	// Verificar si sessionStorage está disponible
	isAvailable() {
		try {
			const test = "__sessionStorage_test__";
			sessionStorage.setItem(test, test);
			sessionStorage.removeItem(test);
			return true;
		} catch (_e) {
			return false;
		}
	}

	// Guardar datos del usuario
	setUserData(userData) {
		if (!this.isAvailable()) return false;

		try {
			const dataToStore = {
				...userData,
				timestamp: Date.now(),
				expiresAt: Date.now() + 30 * 60 * 1000, // 30 minutos
			};
			sessionStorage.setItem(this.userKey, JSON.stringify(dataToStore));
			return true;
		} catch (_error) {
			return false;
		}
	}

	// Obtener datos del usuario
	getUserData() {
		if (!this.isAvailable()) return null;

		try {
			const stored = sessionStorage.getItem(this.userKey);
			if (!stored) return null;

			const data = JSON.parse(stored);

			// Verificar si los datos han expirado
			if (data.expiresAt && Date.now() > data.expiresAt) {
				this.clearUserData();
				return null;
			}

			// Remover metadatos antes de retornar
			const {
				timestamp: _timestamp,
				expiresAt: _expiresAt,
				...userData
			} = data;
			return userData;
		} catch (_error) {
			this.clearUserData();
			return null;
		}
	}

	// Guardar estado de autenticación
	setAuthStatus(isAuthenticated, needsPasswordSetup = false) {
		if (!this.isAvailable()) return false;

		try {
			const authData = {
				isAuthenticated,
				needsPasswordSetup,
				timestamp: Date.now(),
				expiresAt: Date.now() + 15 * 60 * 1000, // 15 minutos
			};
			sessionStorage.setItem(this.authStatusKey, JSON.stringify(authData));
			return true;
		} catch (_error) {
			return false;
		}
	}

	// Obtener estado de autenticación
	getAuthStatus() {
		if (!this.isAvailable()) return null;

		try {
			const stored = sessionStorage.getItem(this.authStatusKey);
			if (!stored) return null;

			const data = JSON.parse(stored);

			// Verificar si los datos han expirado
			if (data.expiresAt && Date.now() > data.expiresAt) {
				this.clearAuthStatus();
				return null;
			}

			return {
				isAuthenticated: data.isAuthenticated,
				needsPasswordSetup: data.needsPasswordSetup,
			};
		} catch (_error) {
			this.clearAuthStatus();
			return null;
		}
	}

	// Guardar device fingerprint
	setDeviceFingerprint(fingerprint) {
		if (!this.isAvailable()) return false;

		try {
			sessionStorage.setItem(this.deviceFingerprintKey, fingerprint);
			return true;
		} catch (_error) {
			return false;
		}
	}

	setSessionId(sessionId) {
		if (!this.isAvailable()) return false;
		try {
			sessionStorage.setItem(this.sessionKey, sessionId);
			return true;
		} catch (_error) {
			return false;
		}
	}

	getSessionId() {
		if (!this.isAvailable()) return null;
		try {
			return sessionStorage.getItem(this.sessionKey);
		} catch (_error) {
			return null;
		}
	}

	clearSessionId() {
		if (!this.isAvailable()) return;
		try {
			sessionStorage.removeItem(this.sessionKey);
		} catch (_error) {}
	}

	// Obtener device fingerprint
	getDeviceFingerprint() {
		if (!this.isAvailable()) return null;

		try {
			return sessionStorage.getItem(this.deviceFingerprintKey);
		} catch (_error) {
			return null;
		}
	}

	// Limpiar datos del usuario
	clearUserData() {
		if (!this.isAvailable()) return;

		try {
			sessionStorage.removeItem(this.userKey);
		} catch (_error) {}
	}

	// Limpiar estado de autenticación
	clearAuthStatus() {
		if (!this.isAvailable()) return;

		try {
			sessionStorage.removeItem(this.authStatusKey);
		} catch (_error) {}
	}

	// Limpiar device fingerprint
	clearDeviceFingerprint() {
		if (!this.isAvailable()) return;

		try {
			sessionStorage.removeItem(this.deviceFingerprintKey);
		} catch (_error) {}
	}

	// Limpiar caché de perfil (imagen y curriculum)
	clearProfileCache() {
		if (!this.isAvailable()) return;

		try {
			// Limpiar todas las claves de caché de perfil
			const keysToRemove = [];
			for (let i = 0; i < sessionStorage.length; i++) {
				const key = sessionStorage.key(i);
				if (
					key &&
					(key.startsWith(`${this.prefix}profile_image_`) ||
						key.startsWith(`${this.prefix}curriculum_`))
				) {
					keysToRemove.push(key);
				}
			}
			for (const key of keysToRemove) {
				sessionStorage.removeItem(key);
			}
		} catch (_error) {}
	}

	// Limpiar todos los datos
	clearAll() {
		this.clearUserData();
		this.clearAuthStatus();
		this.clearDeviceFingerprint();
		this.clearSessionId();
		this.clearProfileCache();
	}

	// Verificar si hay datos válidos en cache
	hasValidCache() {
		const userData = this.getUserData();
		const authStatus = this.getAuthStatus();

		return (
			userData !== null && authStatus !== null && authStatus.isAuthenticated
		);
	}

	// Debug: mostrar todos los datos almacenados
	debug() {
		if (!this.isAvailable()) {
			return;
		}
	}
}

export const sessionStorageService = new SessionStorageService();
