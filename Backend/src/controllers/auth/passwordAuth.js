import bcrypt from 'bcrypt';
import { prisma } from '../../../config/database.js';
import { TokenService } from '../../services/tokenService.js';  // Importa el servicio de tokens para sesion
import { emailService } from '../../services/emailService.js';  // Importa el servicio de email para operaciones de envio de correos(Como recuperacion de contraseña)

// Función auxiliar para envío de emails (implementar según tu servicio)
// Reemplazar la función sendPasswordResetEmail
const sendPasswordResetEmail = async (email, resetToken) => {
    try {
        await emailService.sendPasswordResetEmail(email, resetToken);   // Intenta enviar un email de restablecimiento de contraseña usando el servicio de email
        console.log(`✅ Email de recuperación enviado exitosamente a: ${email}`);   // Respuesta exitosa
    } catch (error) {
        console.error(`❌ Error enviando email a ${email}:`, error.message);    // Captura de errores
        throw error;
    }
};

export const traditionalLogin = async (req, res) => {
    try {
        const { email, password } = req.body;   // Extrae el email y la contraseña del cuerpo de la solicitud
        
        // Buscar usuario por email
        const userAuth = await prisma.usuarioAuth.findFirst({
            where: { // Condiciones de busqueda
                usuario: { email },
                isVerified: true
            },
            include: {  // Incluye datos relacionados
                usuario: {
                    include: {
                        role: true,
                        perfil: true
                    }
                }
            }
        });
        
        if (!userAuth) {    // Si no se encuentra un usuario, devuelve un error HTTP 401 con mensaje de credenciales inválidas.
            return res.status(401).json({
                error: 'Credenciales inválidas'
            });
        }
        
        // Verificar contraseña
        const isValidPassword = await bcrypt.compare(password, userAuth.contrasena);    //Compara las contraseñas proporcionadas con el hash almacenado usando bcrypt
        if (!isValidPassword) { //Verificacion en caso de que no coincidan
            return res.status(401).json({
                error: 'Credenciales inválidas'
            });
        }
        
        // Actualizar último registro de autenticacion del ultimo login
        await prisma.usuarioAuth.update({
            where: { usuarioId: userAuth.usuarioId },
            data: { lastLoginAt: new Date() }
        });
        
        // Generar huella digital del dispositivo
        const deviceFingerprint = TokenService.generateDeviceFingerprint(
            req.headers['user-agent'],
            req.realIP
        );

        // Generar token permanente
        const permanentToken = TokenService.generatePermanentToken(userAuth.usuario, deviceFingerprint);
        
        // Guardar token permanente (esto revocará automáticamente otros tokens del mismo dispositivo)
        await TokenService.savePermanentToken(
            userAuth.usuarioId,
            permanentToken,
            req.headers['user-agent'],
            req.realIP,
            deviceFingerprint
        );
        
        // Configurar cookie permanente
        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            domain: process.env.NODE_ENV === 'production' ? process.env.COOKIE_DOMAIN : undefined,
            maxAge: 365 * 24 * 60 * 60 * 1000 // 1 año (prácticamente permanente)
        };
        
        res.cookie('permanentToken', permanentToken, cookieOptions);
        
        console.log(`✅ Login tradicional exitoso para: ${email}`);
        
        res.json({
            success: true,
            user: {
                id: userAuth.usuario.id,
                email: userAuth.usuario.email,
                role: userAuth.usuario.role.name,
                perfil: userAuth.usuario.perfil
            },
            permanentToken,
            deviceFingerprint
        });
        
    } catch (error) {
        console.error('❌ Error en login tradicional:', error);
        res.status(500).json({ 
            error: 'Error interno del servidor' 
        });
    }
};

export const setupPassword = async (req, res) => {
    try {
        const { password, confirmPassword } = req.body;
        
        // Validar que las contraseñas coincidan
        if (password !== confirmPassword) { //Verificaion de que ambas contraseñas sean iguales
            return res.status(400).json({ 
                error: 'Las contraseñas no coinciden' 
            });
        }
        
        // Verificar si ya tiene una contraseña personalizada
        const userAuth = await prisma.usuarioAuth.findUnique({
            where: { usuarioId: req.user.id }
        });
        
        if (!userAuth) {
            return res.status(404).json({ 
                error: 'Usuario no encontrado' 
            });
        }
        
        // Hashear la nueva contraseña
        const hashedPassword = await bcrypt.hash(password, 12);
        
        // Actualizar la contraseña
        await prisma.usuarioAuth.update({
            where: { usuarioId: req.user.id },
            data: { 
                contrasena: hashedPassword,
                isVerified: true
            }
        });
        
        console.log(`✅ Contraseña configurada para usuario: ${req.user.email}`);
        
        res.json({
            success: true,
            message: 'Contraseña configurada exitosamente'
        });
        
    } catch (error) {
        console.error('❌ Error al configurar contraseña:', error);
        res.status(500).json({ 
            error: 'Error interno del servidor' 
        });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        
        // Buscar usuario por medio del email
        const usuario = await prisma.usuarioInfo.findUnique({
            where: { email },
            include: { auth: true }
        });
        
        if (!usuario) {
            // Por seguridad, no revelar si el email existe
            return res.json({
                success: true,
                message: 'Recibirás instrucciones para recuperar tu contraseña'
            });
        }
        
        // Generar token de recuperación
        const resetToken = TokenService.generatePasswordResetToken();   //Genera un Token aleatorio seguro
        const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); //Tiempo de expiracion: 1 hora
        
        // Guardar token en base de datos
        await prisma.usuarioAuth.update({
            where: { usuarioId: usuario.id },
            data: {
                verificationToken: resetToken,
                // Agregar campo resetTokenExpiry al schema si no existe
            }
        });
        
        // Enviar email con un enlace (implementar servicio de email)
        await sendPasswordResetEmail(email, resetToken); 
        
        console.log(`📧 Email de recuperación enviado a: ${email}`);
        
        res.json({
            success: true,
            message: 'Recibirás instrucciones para recuperar tu contraseña'
        });
        
    } catch (error) {
        console.error('❌ Error en recuperación de contraseña:', error);
        res.status(500).json({ 
            error: 'Error interno del servidor' 
        });
    }
};

//Proceso del token que el usuario recibio por correo
export const resetPassword = async (req, res) => {
    try {
        const { token, password, confirmPassword } = req.body;
        
        // Validar que las contraseñas coincidan
        if (password !== confirmPassword) {
            return res.status(400).json({ 
                error: 'Las contraseñas no coinciden' 
            });
        }
        
        // Buscar usuario por token
        const userAuth = await prisma.usuarioAuth.findFirst({
            where: { 
                verificationToken: token
                // Agregar validación de expiración cuando tengas el campo
            },
            include: { usuario: true }
        });
        
        if (!userAuth) {
            return res.status(400).json({ 
                error: 'Token inválido o expirado' 
            });
        }
        
        // Hashear nueva contraseña
        const hashedPassword = await bcrypt.hash(password, 12);
        
        // Actualizar contraseña y limpiar token
        await prisma.usuarioAuth.update({
            where: { id: userAuth.id },
            data: {
                contrasena: hashedPassword,
                verificationToken: null,
                isVerified: true
            }
        });
        
        // Revocar todos los tokens existentes por seguridad
        await TokenService.revokeAllUserTokens(userAuth.usuarioId);
        
        console.log(`🔐 Contraseña restablecida para: ${userAuth.usuario.email}`);
        
        res.json({
            success: true,
            message: 'Contraseña restablecida exitosamente'
        });
        
    } catch (error) {
        console.error('❌ Error al restablecer contraseña:', error);
        res.status(500).json({ 
            error: 'Error interno del servidor' 
        });
    }
};