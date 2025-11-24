class SessionStorageService {
	constructor() {
		this.prefix = "bolsa_empleo_";
		this.userKey = `${this.prefix}user_data`;
		this.authStatusKey = `${this.prefix}auth_status`;
		this.deviceFingerprintKey = `${this.prefix}device_fingerprint`;
	}

	// Verificar si sessionStorage está disponible
	isAvailable() {
		try {
			const test = "__sessionStorage_test__";
			sessionStorage.setItem(test, test);
			sessionStorage.removeItem(test);
			return true;
		} catch (e) {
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
		} catch (error) {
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
			const { timestamp, expiresAt, ...userData } = data;
			return userData;
		} catch (error) {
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
		} catch (error) {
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
		} catch (error) {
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
		} catch (error) {
			return false;
		}
	}

	// Obtener device fingerprint
	getDeviceFingerprint() {
		if (!this.isAvailable()) return null;

		try {
			return sessionStorage.getItem(this.deviceFingerprintKey);
		} catch (error) {
			return null;
		}
	}

	// Limpiar datos del usuario
	clearUserData() {
		if (!this.isAvailable()) return;

		try {
			sessionStorage.removeItem(this.userKey);
		} catch (error) {}
	}

	// Limpiar estado de autenticación
	clearAuthStatus() {
		if (!this.isAvailable()) return;

		try {
			sessionStorage.removeItem(this.authStatusKey);
		} catch (error) {}
	}

	// Limpiar device fingerprint
	clearDeviceFingerprint() {
		if (!this.isAvailable()) return;

		try {
			sessionStorage.removeItem(this.deviceFingerprintKey);
		} catch (error) {}
	}

	setDoubleAuthStatus(googleAuth, googleDrive, bothCompleted) {
		if (!this.isAvailable()) return;

		try {
			const data = {
				googleAuth: Boolean(googleAuth),
				googleDrive: Boolean(googleDrive),
				bothCompleted: Boolean(bothCompleted),
				timestamp: Date.now(),
				expiresAt: Date.now() + 5 * 60 * 1000,
			};

			sessionStorage.setItem("doubleAuthStatus", JSON.stringify(data));
		} catch (error) {}
	}

	// Obtener estado de doble autenticación
	getDoubleAuthStatus() {
		if (!this.isAvailable()) return null;

		try {
			const stored = sessionStorage.getItem("doubleAuthStatus");
			if (!stored) return null;

			const data = JSON.parse(stored);

			// Verificar si los datos han expirado
			if (data.expiresAt && Date.now() > data.expiresAt) {
				this.clearDoubleAuthStatus();
				return null;
			}

			return {
				googleAuth: data.googleAuth,
				googleDrive: data.googleDrive,
				bothCompleted: data.bothCompleted,
			};
		} catch (error) {
			this.clearDoubleAuthStatus();
			return null;
		}
	}

	// Limpiar estado de doble autenticación
	clearDoubleAuthStatus() {
		if (!this.isAvailable()) return;

		try {
			sessionStorage.removeItem("doubleAuthStatus");
		} catch (error) {}
	}

	// Limpiar todos los datos
	clearAll() {
		this.clearUserData();
		this.clearAuthStatus();
		this.clearDeviceFingerprint();
		this.clearDoubleAuthStatus();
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
