import { prisma } from '../../../config/database.js';
import { GoogleAuthService } from '../../services/googleAuthService.js';    // Importa el servicio de autenticación de Google.
import { GoogleDriveService } from '../../services/googleDriveService.js';  // Importa el servicio de Google Drive para validaciones.

// Caché en memoria para validaciones de Google Drive (5 minutos de TTL)
// Crea una estructura Map para almacenar en caché las validaciones de Google Drive con 5 minutos de tiempo de vida.
const driveValidationCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos


export const getMe = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Obtener datos del usuario una sola vez
        const usuario = await prisma.usuarioInfo.findUnique({
            where: { id: userId },
            include: {
                role: true,
                perfil: true,
                curriculum: true
            }
        });

        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        // Usar valores de la BD como base (evitar validaciones costosas en cada request)
        // Obtiene los valores base de estado de la autenticacion de Google desde la BD
        let finalGoogleAuthCompleted = usuario.googleAuthCompleted || false;
        let finalGoogleDriveLinked = usuario.googleDriveLinked || false;

        // Solo validar Google Drive si está marcado como vinculado y no hay caché válido
        if (usuario.googleDriveLinked) {
            const cacheKey = `drive_${userId}`;
            const cached = driveValidationCache.get(cacheKey);
            
            if (cached && (Date.now() - cached.timestamp) < CACHE_TTL) {    // Verifica si algun valor cache no ha expirado y lo usa, de lo contrario sigue
                // Usar valor del caché
                finalGoogleDriveLinked = cached.isValid;
            } else {
                // Validar solo si no hay caché válido
                try {
                    const googleDriveValidation = await GoogleDriveService.validateGoogleDriveStatus(req, userId);
                    finalGoogleDriveLinked = googleDriveValidation.newStatus; // Realiza la validación real de Google Drive y actualiza el estado final.
                    
                    // Guardar en caché
                    driveValidationCache.set(cacheKey, {    // Guarda el resultado de la validación en caché para futuras consultas.
                        isValid: finalGoogleDriveLinked,
                        timestamp: Date.now()
                    });
                    
                    // Limpiar caché antiguo (opcional, para evitar memory leaks)
                    if (driveValidationCache.size > 1000) {
                        const oldEntries = Array.from(driveValidationCache.entries())
                            .filter(([, value]) => (Date.now() - value.timestamp) > CACHE_TTL);
                        oldEntries.forEach(([key]) => driveValidationCache.delete(key));
                    }
                } catch (error) {
                    // En caso de error, usar valor de BD y no bloquear la respuesta
                    console.error('Error validating Google Drive (using DB value):', error);
                    finalGoogleDriveLinked = usuario.googleDriveLinked || false;
                }
            }
        }

        // Respuesta optimizada
        res.json({  // Devuelve todos los datos del usuario con los estados de autenticación actualizados, y maneja errores.
            success: true,
            data: {
                id: usuario.id,
                email: usuario.email,
                role: usuario.role?.name || 'user',
                perfil: usuario.perfil,
                curriculum: usuario.curriculum,
                // Estados de autenticación Google (optimizados)
                googleAuthCompleted: finalGoogleAuthCompleted,
                googleDriveLinked: finalGoogleDriveLinked,
                // Validación completa de ambas autenticaciones
                bothGoogleAuthsCompleted: finalGoogleAuthCompleted && finalGoogleDriveLinked,
                // Campo básico de primer login
                isFirstLogin: usuario.isFirstLogin || false
            }
        });
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};