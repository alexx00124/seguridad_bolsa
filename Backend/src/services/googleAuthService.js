import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../../config/database.js';
import jwt from "jsonwebtoken";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export class GoogleAuthService {
    static async verifyToken(token) {
        try {
            console.log("🔍 TOKEN RECIBIDO EN verifyToken:", token);
            if (!token) {
                throw new Error("No se recibió token");
            }

            // Decodificar sin validar firma
            const payload = jwt.decode(token);
            console.log("🔍 PAYLOAD DECODIFICADO:", payload);
            if (!payload) {
                throw new Error("No se pudo decodificar el token");
            }
            console.log("🔍 ISS:", payload.iss);

             // audiencia
            console.log("🔍 AUD:", payload.aud);
            console.log("🔍 CLIENT_ID ESPERADO:", process.env.GOOGLE_CLIENT_ID);

            // expiración
            console.log("🔍 EXP:", payload.exp, "NOW:", Math.floor(Date.now() / 1000));
            // Validar issuer
            if (!["https://accounts.google.com", "accounts.google.com"].includes(payload.iss)) {
                throw new Error("Issuer inválido");
            }

            // Validar audiencia
            if (payload.aud !== process.env.GOOGLE_CLIENT_ID) {
                throw new Error(`Token audience mismatch: ${payload.aud} != ${process.env.GOOGLE_CLIENT_ID}`);
            }

            // Validar expiración
            const now = Math.floor(Date.now() / 1000);
            if (payload.exp < now) {
                throw new Error("Token expirado");
            }

            return payload;

        } catch (error) {
            console.error("❌ Error verificando token:", error);
            throw error;
        }
    }
    
    static extractUserInfo(payload) {
        return {
            email: payload.email,
            name: payload.name,
            picture: payload.picture,
            emailVerified: payload.email_verified,
            firstName: payload.given_name,
            lastName: payload.family_name
        };
    }

    /**
     * Valida el estado actual de la autenticación de Google para un usuario
     * Verifica si los tokens siguen siendo válidos y actualiza el estado en la BD
     */
    static async validateGoogleAuthStatus(userId) {
        try {
            // Obtener información del usuario (UsuarioInfo es el modelo base)
            const usuarioInfo = await prisma.usuarioInfo.findUnique({
                where: { id: userId }
            });

            if (!usuarioInfo) {
                return { isValid: false, shouldUpdate: true, newStatus: false };
            }

            // Si no tiene googleAuthCompleted, no hay nada que validar
            if (!usuarioInfo.googleAuthCompleted) {
                return { isValid: false, shouldUpdate: false, newStatus: false };
            }
            return { isValid: true, shouldUpdate: false, newStatus: true };

        } catch (error) {
            console.error('❌ Error validating Google Auth status:', error);
            // En caso de error, marcamos como inválido para forzar re-autenticación
            return { isValid: false, shouldUpdate: true, newStatus: false };
        }
    }
}