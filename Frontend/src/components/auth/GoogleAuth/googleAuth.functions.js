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

    startGoogleDriveAuthAndWait: async ({
        timeoutMs = 120000,
        pollIntervalMs = 2000,
    } = {}) => {
        let authUrl;

        try {
            const response = await fetch(`${BASE_URL}/auth/google/drive/url`, {
                method: "GET",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
            });

            if (!response.ok)
                throw new Error(`Error al obtener URL de autorización: ${response.status}`);

            const data = await response.json();
            authUrl = data.authUrl || data.url;

            if (!authUrl)
                throw new Error("No se recibió URL de autorización válida del servidor.");
        } catch (e) {
            throw new Error(`No se pudo obtener la URL de autorización: ${e.message}`);
        }

        const width = 520;
        const height = 650;
        const left = window.screenX + Math.max(0, (window.outerWidth - width) / 2);
        const top = window.screenY + Math.max(0, (window.outerHeight - height) / 2);

        let popup = null;
        try {
            popup = window.open(
                authUrl,
                "google_drive_auth",
                `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes`
            );
        } catch (e) {
            throw new Error("El navegador bloqueó el popup. Habilita los popups.");
        }

        if (!popup) {
            throw new Error("Popup bloqueado. Habilita las ventanas emergentes.");
        }

        const startedAt = Date.now();

        return new Promise((resolve, reject) => {
            let intervalId = null;
            let pollId = null;

            const cleanUp = () => {
                if (intervalId) clearInterval(intervalId);
                if (pollId) clearInterval(pollId);
            };

            const messageHandler = async (event) => {
                if (typeof event.data === "object" && event.data?.type === "GOOGLE_DRIVE_AUTH_COMPLETED") {
                    window.removeEventListener("message", messageHandler);
                    cleanUp();

                    try {
                        const status = await googleAuthFunctions.checkAuthStatus();
                        if (status.googleDrive) {
                            resolve({ success: true, status });
                        } else {
                            reject(new Error("Autorización de Google Drive no confirmada."));
                        }
                    } catch (e) {
                        reject(e);
                    }
                }
            };

            window.addEventListener("message", messageHandler);

            pollId = setInterval(async () => {
                const status = await googleAuthFunctions.checkAuthStatus();
                if (status.googleDrive) {
                    window.removeEventListener("message", messageHandler);
                    try {
                        popup.close();
                    } catch (_) {}
                    cleanUp();
                    resolve({ success: true, status });
                }
            }, pollIntervalMs);

            intervalId = setInterval(async () => {
                const elapsed = Date.now() - startedAt;

                if (popup.closed) {
                    window.removeEventListener("message", messageHandler);
                    cleanUp();

                    const status = await googleAuthFunctions.checkAuthStatus();
                    if (status.googleDrive) {
                        resolve({ success: true, status });
                    } else {
                        reject(new Error("Se cerró la ventana sin completar Google Drive."));
                    }
                }

                if (elapsed > timeoutMs) {
                    window.removeEventListener("message", messageHandler);
                    try {
                        popup.close();
                    } catch (_) {}
                    cleanUp();
                    reject(new Error("Tiempo de espera agotado para Google Drive."));
                }
            }, 500);
        });
    },
};
