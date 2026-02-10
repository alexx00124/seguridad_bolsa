import { prisma } from '../../config/database.js';

// Caché en memoria para perfiles (3 minutos de TTL)
const perfilCache = new Map();
const PERFIL_CACHE_TTL = 3 * 60 * 1000; // 3 minutos

export const getPerfil = async (req, res) => {
    try {
        const userId = req.user.id;     // Extrae el ID
        const cacheKey = `perfil_${userId}`;    // Crea una clave univa para el cache
        
        // Verificar caché primero y si no ha expirado devolviendolo si asi es
        const cached = perfilCache.get(cacheKey);
        if (cached && (Date.now() - cached.timestamp) < PERFIL_CACHE_TTL) {
            return res.json({
                success: true,
                perfil: cached.perfil
            });
        }
        
        const perfil = await prisma.usuarioPerfil.findUnique({
            where: { usuarioId: userId }
        });

        if (!perfil) {
            return res.status(404).json({ error: 'Perfil no encontrado' });
        }

        // Guardar en caché
        perfilCache.set(cacheKey, {
            perfil,
            timestamp: Date.now()
        });
        
        // Limpiar caché antiguo periódicamente
        if (perfilCache.size > 200) {
            const oldEntries = Array.from(perfilCache.entries())
                .filter(([, value]) => (Date.now() - value.timestamp) > PERFIL_CACHE_TTL);
            oldEntries.forEach(([key]) => {
                perfilCache.delete(key);
            });
        }

        res.json({
            success: true,
            perfil
        });
    } catch (error) {
        console.error('Error al obtener perfil:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};


export const updatePerfil = async (req, res) => {   // Funcion exportada que actualizara la informacion del usuario
    try {
        const userId = req.user.id;
        const {
            primerNombre,
            segundoNombre,
            primerApellido,
            segundoApellido,
            tipoDocumento,
            numeroDocumento,
            imagenPerfil,
            hojaDeVida
        } = req.body;

        // Verificar si ya existe un perfil
        const existingPerfil = await prisma.usuarioPerfil.findUnique({
            where: { usuarioId: userId }
        });

        let perfil;
        if (existingPerfil) {
            // Actualizar perfil existente
            perfil = await prisma.usuarioPerfil.update({
                where: { usuarioId: userId },
                data: {
                    primerNombre,
                    segundoNombre,
                    primerApellido,
                    segundoApellido,
                    tipoDocumento,
                    numeroDocumento,
                    imagenPerfil,
                    hojaDeVida
                }
            });
        } else {
            // Crear nuevo perfil
            perfil = await prisma.usuarioPerfil.create({
                data: {
                    usuarioId: userId,
                    primerNombre,
                    segundoNombre,
                    primerApellido,
                    segundoApellido,
                    tipoDocumento,
                    numeroDocumento,
                    imagenPerfil,
                    hojaDeVida
                }
            });
        }

        // Invalidar caché después de actualizar
        const cacheKey = `perfil_${userId}`;
        perfilCache.delete(cacheKey);

        res.json({
            success: true,
            message: 'Perfil actualizado exitosamente',
            perfil
        });
    } catch (error) {
        console.error('Error al actualizar perfil:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};


export const deletePerfil = async (req, res) => {   // Funcion exportada encargada de eliminar un perfil en dado caso
    try {
        const usuario = await prisma.userInfo.findUnique({
            where: { id: req.user.id },
            include: {
                perfil: true,
                curriculum: true,
                auth: true,
                tokens: true
            }
        });

        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        // Eliminar en cascada usando transacción
        await prisma.$transaction(async (tx) => {
            // 1. Eliminar todos los tokens
            await tx.token.deleteMany({
                where: { usuarioId: req.user.id }
            });

            // 2. Eliminar curriculum si existe
            if (usuario.curriculum) {
                await tx.curriculum.delete({
                    where: { usuarioId: req.user.id }
                });
            }

            // 3. Eliminar perfil si existe
            if (usuario.perfil) {
                await tx.usuarioPerfil.delete({
                    where: { usuarioId: req.user.id }
                });
            }

            // 4. Eliminar autenticación
            if (usuario.auth) {
                await tx.usuarioAuth.delete({
                    where: { usuarioId: req.user.id }
                });
            }

            // 5. Finalmente eliminar el usuario principal
            await tx.usuarioInfo.delete({
                where: { id: req.user.id }
            });
        });

        // Limpiar cookies
        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            domain: process.env.NODE_ENV === 'production' ? process.env.COOKIE_DOMAIN : undefined
        };
        
        res.clearCookie('permanentToken', cookieOptions);

        res.json({
            success: true,
            message: 'Cuenta eliminada exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar cuenta:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};
