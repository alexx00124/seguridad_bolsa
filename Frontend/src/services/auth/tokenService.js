import { cookieService } from "./cookieService";

export const tokenService = {
	// Get access token from cookies
	getAccessToken: () => {
		return cookieService.getAccessToken();
	},

	// Get refresh token from cookies
	getRefreshToken: () => {
		return cookieService.getRefreshToken();
	},

	// Set access token
	setAccessToken: (token) => {
		cookieService.setAccessToken(token);
	},

	// Set refresh token
	setRefreshToken: (token) => {
		cookieService.setRefreshToken(token);
	},

	// Set both tokens
	setTokens: (accessToken, refreshToken) => {
		cookieService.setAccessToken(accessToken);
		cookieService.setRefreshToken(refreshToken);
	},

	// Clear all tokens
	clearTokens: () => {
		cookieService.clearTokens();
	},

	// Check if user is authenticated (has valid access token)
	isAuthenticated: () => {
		const token = cookieService.getAccessToken();
		if (!token) {
			return false;
		}

		try {
			// Check if token is expired
			const payload = JSON.parse(atob(token.split(".")[1]));
			const currentTime = Date.now() / 1000;
			const isValid = payload.exp > currentTime;
			return isValid;
		} catch (error) {
			return false;
		}
	},

	// Get token payload (decoded JWT)
	getTokenPayload: (token) => {
		if (!token) return null;

		try {
			return JSON.parse(atob(token.split(".")[1]));
		} catch (error) {
			console.error("Error decoding token:", error);
			return null;
		}
	},

	// Check if token is about to expire (within 5 minutes)
	isTokenExpiringSoon: (token) => {
		const payload = tokenService.getTokenPayload(token);
		if (!payload) return true;

		const currentTime = Date.now() / 1000;
		const timeUntilExpiry = payload.exp - currentTime;

		// Return true if token expires within 5 minutes (300 seconds)
		return timeUntilExpiry < 300;
	},

	// Get user info from token
	getUserFromToken: (token) => {
		const payload = tokenService.getTokenPayload(token);
		if (!payload) return null;

		return {
			id: payload.sub || payload.userId,
			email: payload.email,
			name: payload.name,
			role: payload.role,
		};
	},

	// Debug function
	debugTokens: () => {
		cookieService.debugCookies();
		return cookieService.testCookies();
	},
};
