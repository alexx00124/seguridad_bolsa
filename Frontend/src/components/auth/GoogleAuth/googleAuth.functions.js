const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
import { authAPI } from "../../../services/api/auth.api";
import { sessionStorageService } from "../../../services/utils/sessionStorageService";
import { BASE_URL } from "../../../../config/axiosSetup";

export const googleAuthFunctions = {

    initializeGoogleAuth: () => {
        return new Promise((resolve, reject) => {
            if (!GOOGLE_CLIENT_ID) {
                reject(new Error("Google Client ID no configurado"));
                return;
            }

            const doInitialize = () => {
                try {
                    window.google.accounts.id.initialize({
                        client_id: GOOGLE_CLIENT_ID,
                        callback: () => {},
                        auto_select: false
                    });
                    resolve();
                } catch (error) {
                    reject(error);
                }
            };

            if (window.google?.accounts?.id) {
                doInitialize();
            } else {
                let attempts = 0;
                const maxAttempts = 50;
                const timer = setInterval(() => {
                    attempts++;
                    if (window.google?.accounts?.id) {
                        clearInterval(timer);
                        doInitialize();
                    } else if (attempts >= maxAttempts) {
                        clearInterval(timer);
                        reject(new Error("Google Identity Services no disponible"));
                    }
                }, 100);
            }
        });
    },

    /** Renderiza el botón oficial */
    renderGoogleButton: (elementId, callback) => {
        if (!window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback,
            auto_select: false
        });

        const el = document.getElementById(elementId);
        if (!el) return;

        window.google.accounts.id.renderButton(el, {
            theme: "outline",
            size: "large",
            width: 400,
            text: "signin_with",
            shape: "rectangular",
        });
    },

    /** Login usando solo el botón oficial, sin One Tap */
    signInWithGoogle: () => {
        return new Promise((resolve, reject) => {
            try {
                window.google.accounts.id.initialize({
                    client_id: GOOGLE_CLIENT_ID,
                    callback: (response) => {
                        if (response.credential) {
                            resolve({
                                id_token: response.credential,
                                credential: response.credential,
                            });
                        } else {
                            reject(new Error("No se recibió credencial de Google"));
                        }
                    },
                    auto_select: false
                });

                // Nada de prompt(), nada de One Tap, nada de popup
            } catch (err) {
                reject(err);
            }
        });
    },

    signOutFromGoogle: () => {
        if (window.google?.accounts?.id) {
            window.google.accounts.id.disableAutoSelect();
        }
    },

    // === Doble autenticación ===
    checkAuthStatus: async () => {
        try {
            const cachedStatus = sessionStorageService.getDoubleAuthStatus();
            if (cachedStatus) {
                return cachedStatus;
            }

            const response = await authAPI.getMe();
            const me = response?.data ?? response ?? {};

            const googleAuth = Boolean(me.googleAuthCompleted ?? false);
            const googleDrive = Boolean(me.googleDriveLinked ?? false);
            const bothCompleted = Boolean(me.bothGoogleAuthsCompleted ?? false);

            const result = { googleAuth, googleDrive, bothCompleted, raw: me };
            sessionStorageService.setDoubleAuthStatus(
                googleAuth,
                googleDrive,
                bothCompleted
            );

            return result;
        } catch (e) {
            return {
                googleAuth: false,
                googleDrive: false,
                bothCompleted: false,
                raw: null,
            };
        }
    },

    startGoogleDriveAuthAndWait: async (popup, { timeoutMs = 120000, pollIntervalMs = 2000 } = {}) => {
        
        if (!popup || popup.closed) {
            throw new Error("No se pudo abrir el popup. Habilita ventanas emergentes.");
        }
    
        // Obtener URL del backend
        const response = await fetch(`${BASE_URL}/auth/google/drive/url`, {
            method: "GET",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
        });
    
        if (!response.ok) {
            popup.close();
            throw new Error("Error al obtener la URL de Google Drive");
        }
    
        const data = await response.json();
        popup.location.href = data.authUrl;
    
        const startedAt = Date.now();
    
        return new Promise((resolve, reject) => {
        
            let pollId = setInterval(async () => {
                try {
                    const status = await googleAuthFunctions.checkAuthStatus();
                    if (status.googleDrive) {
                        clearInterval(pollId);
                        popup.close();
                        resolve({ success: true, status });
                    }
                } catch (_) {}
            }, pollIntervalMs);
        
            let timer = setInterval(() => {
                const elapsed = Date.now() - startedAt;
            
                if (popup.closed) {
                    clearInterval(timer);
                    clearInterval(pollId);
                    reject(new Error("El usuario cerró la ventana sin completar Google Drive."));
                }
            
                if (elapsed > timeoutMs) {
                    clearInterval(timer);
                    clearInterval(pollId);
                    popup.close();
                    reject(new Error("Tiempo agotado para completar Google Drive."));
                }
            }, 500);
        });
    }

};
