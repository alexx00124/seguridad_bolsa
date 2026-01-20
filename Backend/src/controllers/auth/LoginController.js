import { prisma } from '../../../config/database.js';
import bcrypt from 'bcrypt';
import { TokenService } from '../../services/tokenService.js';

/**
 * Controlador de inicio de sesión tradicional (email/password)
 * Sigue la misma estructura y patrones de seguridad que RegisterController
 */
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log("🔎 Intentando login para:", email);

        // Buscar usuario por email con sus relaciones
        const user = await prisma.userInfo.findUnique({
            where: { email },
            include: {
                role: true,
                perfil: true,
                auth: true
            }
        });

        // Verificar que el usuario existe
        if (!user) {
            console.log("Usuario no encontrado:", email);
            return res.status(401).json({
                error: 'Credenciales inválidas'
            });
        }

        // Verificar que tiene auth configurado
        if (!user.auth) {
            console.log("Usuario sin autenticación configurada:", email);
            return res.status(401).json({
                error: 'Credenciales inválidas'
            });
        }

        // Verificar que la cuenta está verificada
        if (!user.auth.isVerified) {
            console.log("Cuenta no verificada:", email);
            return res.status(401).json({
                error: 'Cuenta no verificada. Por favor verifica tu correo electrónico.'
            });
        }

        // Verificar contraseña con bcrypt
        const isValidPassword = await bcrypt.compare(password, user.auth.password);

        if (!isValidPassword) {
            console.log("Contraseña incorrecta para:", email);
            return res.status(401).json({
                error: 'Credenciales inválidas'
            });
        }

        // Actualizar último login
        await prisma.userAuth.update({
            where: { userId: user.id },
            data: { lastLoginAt: new Date() }
        });

        console.log("Credenciales válidas para:", email);

        // Generar huella digital del dispositivo para seguridad
        const deviceFingerprint = TokenService.generateDeviceFingerprint(
            req.headers['user-agent'],
            req.realIP
        );

        // Generar token permanente
        const permanentToken = TokenService.generatePermanentToken(user, deviceFingerprint);

        // Guardar token (revoca automáticamente tokens anteriores del mismo dispositivo)
        await TokenService.savePermanentToken(
            user.id,
            permanentToken,
            req.headers['user-agent'],
            req.realIP,
            deviceFingerprint
        );

        // Configurar cookie segura
        res.cookie('permanentToken', permanentToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            domain: process.env.NODE_ENV === 'production' ? process.env.COOKIE_DOMAIN : undefined,
            maxAge: 365 * 24 * 60 * 60 * 1000 // 1 año
        });

        console.log(`Login exitoso para: ${email}`);

        // Respuesta exitosa con datos del usuario
        res.json({
            success: true,
            user: {
                id: user.id,
                email: user.email,
                role: user.role.name,
                perfil: user.perfil,
                isFirstLogin: user.isFirstLogin,
                googleAuthCompleted: user.googleAuthCompleted
            },
            permanentToken,
            deviceFingerprint
        });

    } catch (error) {
        console.error("ERROR EN LOGIN:", error);
        res.status(500).json({
            error: 'Error interno del servidor',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
