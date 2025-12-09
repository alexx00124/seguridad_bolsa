import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContextt";
import { googleAuthFunctions } from "./googleAuth.functions";

export const GoogleAuth = () => {
    const [error, setError] = useState("");
    const [loadingDrive, setLoadingDrive] = useState(false);
    const { loginWithGoogle } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        googleAuthFunctions.initializeGoogleAuth()
            .then(() => {
                googleAuthFunctions.renderGoogleButton(
                    "googleSignInButton",
                    async (response) => {
                        setError("");

                        try {
                            if (!response.credential) {
                                setError("No se recibió credencial");
                                return;
                            }

                            // 🔥 1) LOGIN BACKEND
                            const loginResp = await loginWithGoogle(response.credential);
                            if (!loginResp.success) {
                                setError("Error autenticando con Google");
                                return;
                            }

                            // 🔥 2) REVISAR ESTADO
                            const status = await googleAuthFunctions.checkAuthStatus();

                            if (status.bothCompleted) {
                                navigate("/dashboard");
                                return;
                            }

                            // 🔥 3) INICIAR POPUP (AHORA SÍ, FLUJO CORRECTO)
                            setLoadingDrive(true);

                            await googleAuthFunctions.startGoogleDriveAuthAndWait();

                            navigate("/dashboard");

                        } catch (err) {
                            setError(err.message || "Error desconocido");
                        } finally {
                            setLoadingDrive(false);
                        }
                    }
                );
            })
            .catch(() => setError("Error cargando Google Auth"));
    }, []);

    return (
        <div className="w-full space-y-4">

            {/* BOTÓN OFICIAL */}
            <div id="googleSignInButton" className="w-full flex justify-center"></div>

            {/* ESTADO DRIVE */}
            {loadingDrive && (
                <p className="text-sm text-center text-gray-600">
                    Vinculando Google Drive...
                </p>
            )}

            {/* ERROR */}
            {error && (
                <div className="p-4 bg-red-50 text-red-700 border rounded">
                    {error}
                </div>
            )}
        </div>
    );
};
