class CookieService {
	// Detectar si estamos en desarrollo
	isLocalhost() {
		return (
			window.location.hostname === "localhost" ||
			window.location.hostname === "127.0.0.1" ||
			window.location.hostname === ""
		);
	}

	// Detectar si estamos en HTTPS
	isSecure() {
		return window.location.protocol === "https:";
	}

	setPermanentToken(token) {
		const isLocal = this.isLocalhost();
		const maxAge = 365 * 24 * 60 * 60; // 1 año en segundos

		let cookieString;

		if (isLocal) {
			// Para desarrollo local
			cookieString = `permanentToken=${token}; Path=/; SameSite=Lax; Max-Age=${maxAge}`;
		} else {
			// Para producción (Vercel)
			cookieString = `permanentToken=${token}; Path=/; Secure; SameSite=None; Max-Age=${maxAge}`;
		}

		document.cookie = cookieString;
	}

	getPermanentToken() {
		const token = this.getCookie("permanentToken");
		return token;
	}

	// Mantener compatibilidad con código existente
	setAccessToken(token) {
		this.setPermanentToken(token);
	}

	getAccessToken() {
		return this.getPermanentToken();
	}

	// Funciones obsoletas pero mantenidas para compatibilidad
	setRefreshToken(token) {}

	getRefreshToken() {
		return null;
	}

	getCookie(name) {
		const value = `; ${document.cookie}`;
		const parts = value.split(`; ${name}=`);
		if (parts.length === 2) return parts.pop().split(";").shift();
		return null;
	}

	clearTokens() {
		const isLocal = this.isLocalhost();

		if (isLocal) {
			document.cookie = `permanentToken=; Path=/; SameSite=Lax; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
			// Limpiar también las cookies obsoletas por compatibilidad
			document.cookie = `accessToken=; Path=/; SameSite=Lax; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
			document.cookie = `refreshToken=; Path=/; SameSite=Lax; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
		} else {
			document.cookie = `permanentToken=; Path=/; Secure; SameSite=None; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
			// Limpiar también las cookies obsoletas por compatibilidad
			document.cookie = `accessToken=; Path=/; Secure; SameSite=None; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
			document.cookie = `refreshToken=; Path=/; Secure; SameSite=None; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
		}
	}

	// Método para debug - verificar si las cookies se están guardando
	debugCookies() {
		// Método vacío para mantener compatibilidad
	}

	// Verificar si las cookies están funcionando
	testCookies() {
		const testValue = "test_" + Date.now();
		const isLocal = this.isLocalhost();

		if (isLocal) {
			document.cookie = `cookieTest=${testValue}; Path=/; SameSite=Lax; Max-Age=60`;
		} else {
			document.cookie = `cookieTest=${testValue}; Path=/; Secure; SameSite=None; Max-Age=60`;
		}

		// Intentar leerla
		const retrieved = this.getCookie("cookieTest");
		const working = retrieved === testValue;

		// Limpiar cookie de prueba
		if (isLocal) {
			document.cookie =
				"cookieTest=; Path=/; SameSite=Lax; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
		} else {
			document.cookie =
				"cookieTest=; Path=/; Secure; SameSite=None; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
		}

		return working;
	}
}

export const cookieService = new CookieService();
