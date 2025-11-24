import { useState, useEffect, useCallback, useRef } from "react";
import { profileAPI } from "../api/profile.api";
import { useAuth } from "../../../../hooks/useAuth";

// Utils de caché por sesión
const getSessionCache = (key) => {
	try {
		const raw = sessionStorage.getItem(key);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
};
const setSessionCache = (key, value) => {
	try {
		sessionStorage.setItem(key, JSON.stringify(value));
	} catch {}
};
const removeSessionCache = (key) => {
	try {
		sessionStorage.removeItem(key);
	} catch {}
};

export const useProfile = () => {
	const [profile, setProfile] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const { user } = useAuth();
	const initialized = useRef(false);
	const currentUserId = user?.data?.id || user?.id || null;
	const cacheKey = currentUserId
		? `bolsa_empleo_profile_${currentUserId}`
		: null;

	const fetchProfile = useCallback(async () => {
		if (!user) {
			setLoading(false);
			return;
		}

		try {
			setLoading(true);
			setError(null);
			// Usar caché de sesión si existe
			if (cacheKey) {
				const cached = getSessionCache(cacheKey);
				if (cached && cached.data) {
					setProfile(cached.data);
					setLoading(false);
					return;
				}
			}

			const response = await profileAPI.getProfile();

			// Extraer el perfil de la respuesta si viene anidado
			const profileData = response.perfil || response.data?.perfil || response;
			setProfile(profileData);

			// Guardar en caché de sesión
			if (cacheKey) {
				setSessionCache(cacheKey, { data: profileData });
			}
		} catch (err) {
			console.error("Error fetching profile:", err);
			setError(
				err.response?.data?.message ||
					err.message ||
					"Error al cargar el perfil",
			);
		} finally {
			setLoading(false);
		}
	}, [user, cacheKey]);

	const updateProfile = useCallback(
		async (profileData) => {
			try {
				setError(null);
				const response = await profileAPI.updateProfile(profileData);
				const updatedProfile =
					response.perfil || response.data?.perfil || response;
				setProfile(updatedProfile);
				// Actualizar caché de sesión inmediatamente después de actualizar
				if (cacheKey) {
					setSessionCache(cacheKey, { data: updatedProfile });
				}
				return { success: true, data: updatedProfile };
			} catch (err) {
				console.error("Error updating profile:", err);
				const errorMessage =
					err.response?.data?.message ||
					err.message ||
					"Error al actualizar el perfil";
				setError(errorMessage);
				return { success: false, error: errorMessage };
			}
		},
		[user, cacheKey],
	);

	const refreshProfile = useCallback(() => {
		fetchProfile();
	}, [fetchProfile]);

	useEffect(() => {
		// Pre-cargar desde cache si existe
		if (!initialized.current) {
			if (cacheKey) {
				const cached = getSessionCache(cacheKey);
				if (cached && cached.data) {
					setProfile(cached.data);
					setLoading(false);
				} else {
					fetchProfile();
				}
			} else {
				fetchProfile();
			}
			initialized.current = true;
		} else {
			fetchProfile();
		}
	}, [fetchProfile, cacheKey]);

	return {
		profile,
		loading,
		error,
		updateProfile,
		refreshProfile,
		hasProfile: !!profile,
	};
};
