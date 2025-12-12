import { OAuth2Client } from 'google-auth-library';
import bcrypt from 'bcrypt';
import { prisma } from '../../../config/database.js';
import { TokenService } from '../../services/tokenService.js';
import { GoogleAuthService } from '../../services/googleAuthService.js'; //Verifica Tokens y extrae informacion del usuario

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleAuth = async (req, res) => {
    try {
        console.log("📨 Body recibido en /api/auth/google:", req.body);

        // Extraer token
        const token = req.body.credential || req.body.token;
        console.log("🔑 Token recibido:", token ? "OK" : "❌ NO TOKEN");

        if (!token) {
            return res.status(400).json({ error: "No se recibió token de Google", body: req.body });
        }

        // Verificar token de Google
        console.log("🔍 Verificando token...");
        const payload = await GoogleAuthService.verifyToken(token);

        console.log("🧩 Payload recibido:", payload);

        const userInfo = GoogleAuthService.extractUserInfo(payload);
        console.log("🧑‍💻 userInfo extraído:", userInfo);

        console.log("🔎 Buscando usuario por email:", userInfo.email);

        // Buscar usuario existente
        let usuario = await prisma.usuarioInfo.findUnique({
            where: { email: userInfo.email },
            include: { role: true, auth: true, perfil: true }
        });

        console.log("👤 Usuario encontrado:", usuario ? "EXISTE" : "NO EXISTE");

        // Si no existe, crearlo
        if (!usuario) {
            console.log("🆕 Creando nuevo usuario...");

            const defaultRole = await prisma.role.findFirst({
                where: { name: 'usuario' }
            });

            console.log("🔐 Rol encontrado:", defaultRole);

            if (!defaultRole) {
                console.log("❌ Rol 'usuario' NO encontrado en BD");
                return res.status(500).json({ error: 'Rol por defecto no encontrado' });
            }

            usuario = await prisma.usuarioInfo.create({
                data: {
                    email: userInfo.email,
                    roleId: defaultRole.id,
                    isFirstLogin: true,
                    googleAuthCompleted: true,
                    auth: {
                        create: {
                            contrasena: await bcrypt.hash(Math.random().toString(36), 10),
                            isVerified: userInfo.emailVerified || true,
                            emailDomain: userInfo.email.split('@')[1],
                            lastLoginAt: new Date()
                        }
                    },
                    perfil: {
                        create: {
                            primerNombre: userInfo.firstName || userInfo.name?.split(' ')[0] || '',
                            primerApellido: userInfo.lastName || userInfo.name?.split(' ')[1] || '',
                            imagenPerfil: userInfo.picture
                        }
                    }
                },
                include: { role: true, auth: true, perfil: true }
            });

            console.log("✅ Usuario creado:", usuario.id);

        } else {
            console.log("♻️ Usuario existente, actualizando...");

            await prisma.usuarioInfo.update({
                where: { id: usuario.id },
                data: {
                    isFirstLogin: false,
                    googleAuthCompleted: true,
                    updatedAt: new Date()
                }
            });

            console.log("🔐 Verificando usuario.auth:", usuario.auth ? "EXISTE" : "NO EXISTE");

            if (!usuario.auth) {
                console.log("🛠 Creando registro en usuarioAuth...");

                await prisma.usuarioAuth.create({
                    data: {
                        usuarioId: usuario.id,
                        isVerified: true,
                        emailDomain: usuario.email.split("@")[1],
                        lastLoginAt: new Date(),
                    }
                });
            } else {
                console.log("🛠 Actualizando usuarioAuth...");

                await prisma.usuarioAuth.update({
                    where: { usuarioId: usuario.id },
                    data: { lastLoginAt: new Date() }
                });
            }
        }

        console.log("🔐 Generando fingerprint...");
        const deviceFingerprint = TokenService.generateDeviceFingerprint(
            req.headers['user-agent'],
            req.realIP
        );

        console.log("🧬 Fingerprint generado:", deviceFingerprint);

        console.log("🔑 Generando token permanente...");
        const permanentToken = TokenService.generatePermanentToken(usuario, deviceFingerprint);

        console.log("💾 Guardando permanent token...");
        await TokenService.savePermanentToken(
            usuario.id,
            permanentToken,
            req.headers['user-agent'],
            req.realIP,
            deviceFingerprint
        );

        console.log("🍪 Configurando cookie permanente...");

        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            domain: process.env.NODE_ENV === 'production' ? process.env.COOKIE_DOMAIN : undefined,
            maxAge: 365 * 24 * 60 * 60 * 1000
        };

        res.cookie('permanentToken', permanentToken, cookieOptions);

        console.log("🎉 Login Google COMPLETADO, enviando respuesta...");

        res.json({
            success: true,
            user: {
                id: usuario.id,
                email: usuario.email,
                role: usuario.role.name,
                perfil: usuario.perfil
            },
            permanentToken,
            deviceFingerprint
        });

    } catch (error) {
        console.error("❌ ERROR FINAL EN GOOGLE LOGIN:", error);
        console.error("❌ STACK TRACE:", error.stack);
        res.status(500).json({ error: 'Fallo interno en autenticación Google', details: error.message });
    }
};
