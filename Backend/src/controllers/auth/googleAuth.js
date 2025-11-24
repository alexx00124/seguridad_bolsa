import { OAuth2Client } from 'google-auth-library';
import bcrypt from 'bcrypt';
import { prisma } from '../../../config/database.js';
import { TokenService } from '../../services/tokenService.js';
import { GoogleAuthService } from '../../services/googleAuthService.js'; //Verifica Tokens y extrae informacion del usuario

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleAuth = async (req, res) => {
    try {
        const { token } = req.body; //Recibe el cuerpo de la solicitus en este caso del token

        // Verificar el token de Google
        const payload = await GoogleAuthService.verifyToken(token);  // Verificacion del token en caso de que sea falso
        const userInfo = GoogleAuthService.extractUserInfo(payload);    // Obtiene los datos del usuario del payload 

        // Buscar o crear usuario
        let usuario = await prisma.usuarioInfo.findUnique({
            where: { email: userInfo.email },   //  Busca por medio del email
            include: { role: true, auth: true, perfil: true } // Incluye informacion en la consulta
        });

        // En la sección donde se crea un nuevo usuario
        if (!usuario) {
            // Verificacion de datos
            const defaultRole = await prisma.role.findFirst({   //Busca usuario como role por defecto
                where: { name: 'usuario' }
            });

            if (!defaultRole) { // Respuesta en caso de que no lo encuentre
                return res.status(500).json({ error: 'Rol por defecto no encontrado' });
            }

            //Crea un nuevo Registro
            usuario = await prisma.usuarioInfo.create({
                data: {
                    email: userInfo.email,
                    roleId: defaultRole.id,
                    isFirstLogin: true, // Marca el primer login del usuario
                    googleAuthCompleted: true,  //Marca la autenticaion de google se ha completado
                    auth: {     //Un registro de contraseña hasheada
                        create: {
                            contrasena: await bcrypt.hash(Math.random().toString(36), 10),
                            isVerified: userInfo.emailVerified || true, // Establece  el estado de verificacion del email basasdo en google
                            emailDomain: userInfo.email.split('@')[1],  // Extrae el dominio del email para almacenamiento
                            lastLoginAt: new Date()
                        }
                    },
                    perfil: {   //Perfil con datos extraidos de Google
                        create: {
                            primerNombre: userInfo.firstName || userInfo.name?.split(' ')[0] || '', //Establece el primer nombre
                            primerApellido: userInfo.lastName || userInfo.name?.split(' ')[1] || '',    //Establece el primer apellido
                            imagenPerfil: userInfo.picture  // Establece la imagen de Google
                        }
                    }
                },
                include: { role: true, auth: true, perfil: true } // Incluye datos extra para el registro
            });
        } else {
            // En caso de que haya un usuario existente
            await prisma.usuarioInfo.update({ //actualiza el registro que tenga el mismo dato
                where: { id: usuario.id },
                data: {
                    isFirstLogin: false, // Aqui indica que ya no es el primer login 
                    googleAuthCompleted: true, // Marca que la autenticacion se ha completado
                    updatedAt: new Date()
                }
            });
            
            // Verificacion de existencia de usuario por medio de google
            if (!usuario.auth) { //Comprueba si el usuario no tiene registro de autenticacion previo
                await prisma.usuarioAuth.create({   // Crea un nuevo registro de autenticacion del usuario
                    data: {
                        usuarioId: usuario.id,
                        isVerified: true,   //Marca email como verificado
                        emailDomain: usuario.email.split("@")[1],   //Extrae y almacena el dominio del email
                        lastLoginAt: new Date(),    //Registra la fecha del login acutal
                    }
                });
            } else {    //Si ya existia un registro de autenticacion existente
                await prisma.usuarioAuth.update({   //Actualiza el registro de autenticacion basado en el ID
                    where: { usuarioId: usuario.id },
                    data: { lastLoginAt: new Date() }
                });
            }

            /*await prisma.usuarioAuth.update({
                where: { usuarioId: usuario.id },
                data: { lastLoginAt: new Date() }
            });*/
        }

        // Generar huella digital del dispositivo


        const deviceFingerprint = TokenService.generateDeviceFingerprint(   //Almacena la cadena  que describe el dispositivo y lo almacena en el token
            req.headers['user-agent'],
            req.realIP
        );

        // Generar token permanente
        const permanentToken = TokenService.generatePermanentToken(usuario, deviceFingerprint);  //Creacion de una cadena firmada o token permanente

        // Guardar token permanente (esto revocará automáticamente otros tokens del mismo dispositivo)
        await TokenService.savePermanentToken( 
            usuario.id,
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

        // Establecer cookie permanente
        res.cookie('permanentToken', permanentToken, cookieOptions);

        res.json({
            success: true,
            user: {
                id: usuario.id,
                email: usuario.email,
                role: usuario.role.name,
                perfil: usuario.perfil
            },
            permanentToken: permanentToken,
            deviceFingerprint: deviceFingerprint
        });

    } catch (error) {
        console.error('❌ Error en autenticación Google:', error);
        console.error('❌ Stack trace:', error.stack);
        res.status(401).json({ error: 'Token de Google inválido', details: error.message });
    }
};