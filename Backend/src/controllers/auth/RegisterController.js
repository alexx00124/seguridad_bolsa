import { prisma } from '../../../config/database.js';
import bcrypt from 'bcrypt';
import { TokenService } from '../../services/tokenService.js';



export const register = async (req, res) => {
    try {
        const data = req.body;
        
        console.log("🔎 Buscando usuario por email:", data.email);
        
        let user = await prisma.userInfo.findUnique({
            where: { email: data.email },
            include: { role: true, perfil: true, auth: true }
        });

        if (data.password !== data.confirmPassword) {
            return res.status(400).json({
              error: 'Las contraseñas no coinciden'
            });
        }
      
        console.log("👤 Usuario encontrado:", user ? "EXISTE" : "NO EXISTE");
      
        if (!user) {
            console.log("🆕 Creando nuevo usuario...");

            const defaultRole = await prisma.role.findFirst({
                where: { name: 'usuario' }
            });
          
            if (!defaultRole) {
                return res.status(500).json({ error: 'Rol por defecto no encontrado' });
            }
            const hashedPassword = await bcrypt.hash(data.password, 10);
          
            user = await prisma.userInfo.create({
                data: {
                    email: data.email,
                    roleId: defaultRole.id,
                    isFirstLogin: true,
                    googleAuthCompleted: false,
                    
                    auth: {
                        create: {
                            email: data.email,
                            password: hashedPassword,
                            isVerified: true,
                            lastLoginAt: new Date()
                        }
                    },
                  
                    perfil: {
                        create: {
                          firstName: data.primerNombre,
                          secondName: data.segundoNombre,
                          firstLastName: data.primerApellido,
                          secondLastName: data.segundoApellido,
                        
                          documentTypeId: documentType.id,
                          documentNumber: data.numeroDocumento,
                        
                          phoneNumber: data.telefono,
                          country: data.pais,
                          city: data.ciudad,
                          birthDate: new Date(data.fechaNacimiento),
                          profilePicture: data.picture
                        }
                    }

                },
                include: { role: true, auth: true, perfil: true }
            });
          
            console.log("✅ Usuario creado:", user.id);
        }
      
        // 🔐 Token
        const deviceFingerprint = TokenService.generateDeviceFingerprint(
            req.headers['user-agent'],
            req.realIP
        );
      
        const permanentToken = TokenService.generatePermanentToken(user, deviceFingerprint);
      
        await TokenService.savePermanentToken(
            user.id,
            permanentToken,
            req.headers['user-agent'],
            req.realIP,
            deviceFingerprint
        );
      
        res.cookie('permanentToken', permanentToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 365 * 24 * 60 * 60 * 1000
        });
      
        res.json({
            success: true,
            user: {
                id: user.id,
                email: user.email,
                role: user.role.name,
                perfil: user.perfil
            }
        });

    } catch (error) {
        console.error("❌ ERROR FINAL EN REGISTRO:", error);
        res.status(500).json({
            error: 'Fallo interno en registro',
            details: error.message
        });
    }
};



