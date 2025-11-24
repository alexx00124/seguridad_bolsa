import { prisma } from '../../config/database.js';

export const getUsers = async (req, res) => {   // Función exportada para obtener una lista de usuarios
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';
        const skip = (page - 1) * limit;

        // Construye un objeto where para filtrar usuarios según el término de búsqueda (email, primer nombre o apellido), sin distinguir mayúsculas/minúsculas
        const where = search ? {
            OR: [
                { email: { contains: search, mode: 'insensitive' } },
                { perfil: { primerNombre: { contains: search, mode: 'insensitive' } } },
                { perfil: { primerApellido: { contains: search, mode: 'insensitive' } } }
            ]
        } : {};

        //Ejecuta dos consultas en paralelo: una para obtener la lista paginada de usuarios incluyendo rol, perfil y datos de autenticación, y otra para contar el total de usuarios que coinciden con la búsqueda
        const [users, total] = await Promise.all([
            prisma.usuarioInfo.findMany({
                where,
                skip,
                take: limit,
                include: {
                    role: true,
                    perfil: true,
                    auth: {
                        select: {
                            isVerified: true,
                            lastLoginAt: true,
                            emailDomain: true
                        }
                    }
                },
                orderBy: { id: 'desc' }
            }),
            prisma.usuarioInfo.count({ where })
        ]);

        res.json({
            success: true,
            users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = parseInt(id);

        if (isNaN(userId)) {
            return res.status(400).json({ error: 'ID de usuario inválido' });
        }

        const user = await prisma.usuarioInfo.findUnique({
            where: { id: userId },
            include: {
                role: true,
                perfil: true,
                curriculum: true,
                auth: {
                    select: {
                        isVerified: true,
                        lastLoginAt: true,
                        emailDomain: true
                    }
                }
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};


export const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { roleId } = req.body;
        const userId = parseInt(id);

        if (isNaN(userId) || isNaN(roleId)) {
            return res.status(400).json({ error: 'IDs inválidos' });
        }

        // Verificar que el rol existe
        const role = await prisma.role.findUnique({
            where: { id: roleId }
        });

        if (!role) {
            return res.status(404).json({ error: 'Rol no encontrado' });
        }

        // Actualizar el rol del usuario
        const updatedUser = await prisma.usuarioInfo.update({
            where: { id: userId },
            data: { roleId },
            include: {
                role: true,
                perfil: true
            }
        });

        res.json({
            success: true,
            message: 'Rol actualizado exitosamente',
            user: updatedUser
        });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        console.error('Error al actualizar rol:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};