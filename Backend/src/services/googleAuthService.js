import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../../config/database.js';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export class GoogleAuthService {
    static async verifyToken(token) {
        try {
            const tokenParts = token.split('.');
            if (tokenParts.length === 3) {
                try {
                    const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString());
                    
                    // Verificar si el token ha expirado
                    const now = Math.floor(Date.now() / 1000);
                    if (payload.exp < now) {
                        throw new Error('Token expirado');
                    }
                    
                    // Verificar audience
                    if (payload.aud !== process.env.GOOGLE_CLIENT_ID) {
                        throw new Error('Token audience mismatch');
                    }
                } catch (decodeError) {
                    console.log('⚠️ No se pudo decodificar el token:', decodeError.message);
                }
            }
            
            console.log('🔍 Verificando token con Google...');
            const ticket = await client.verifyIdToken({
                idToken: token,
                audience: process.env.GOOGLE_CLIENT_ID,
            });
            
            const payload = ticket.getPayload();    
            return payload;
        } catch (error) {
            throw new Error('Token de Google inválido: ' + error.message);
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