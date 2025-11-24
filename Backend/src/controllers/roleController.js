import { prisma } from '../../config/database.js';

export const getRoles = async (req, res) => {
    try {
        const roles = await prisma.role.findMany({
            orderBy: { name: 'asc' }
        });

        res.json({
            success: true,
            roles
        });
    } catch (error) {
        console.error('Error al obtener roles:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

export const createRole = async (req, res) => {
    try {
        const { name } = req.body;

        // Verificar si el rol ya existe
        const existingRole = await prisma.role.findFirst({
            where: { name: { equals: name, mode: 'insensitive' } }
        });

        if (existingRole) {
            return res.status(400).json({ error: 'El rol ya existe' });
        }

        const role = await prisma.role.create({
            data: { name }
        });

        res.status(201).json({
            success: true,
            message: 'Rol creado exitosamente',
            role
        });
    } catch (error) {
        console.error('Error al crear rol:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};