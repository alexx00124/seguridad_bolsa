import { PrismaClient, TokenType  } from '@prisma/client';

// Configuración condicional según el entorno
const createPrismaClient = () => {
    if (process.env.NODE_ENV === 'production') {
        // En producción, usar Accelerate si la URL es de Prisma
        if (process.env.DATABASE_URL?.startsWith('prisma://')) {
            const { withAccelerate } = require('@prisma/extension-accelerate');
            return new PrismaClient().$extends(withAccelerate());
        }
    }
    // En desarrollo o con URL directa de PostgreSQL
    return new PrismaClient();
};

export const prisma = createPrismaClient();

const connectPrisma = async () => {
    try {
        await prisma.$connect();
        const env = process.env.NODE_ENV || 'development';
        console.log('✅ Conectado a la base de datos exitosamente');
        if (process.env.DATABASE_URL?.startsWith('prisma://')) {
            console.log('🚀 Usando Prisma Accelerate');
        } else {
            console.log('🐘 Usando PostgreSQL directo');
        }
        console.log(`🌍 Entorno: ${env}`);
    } catch (error) {
        console.error('❌ Error al conectar con la base de datos:', error);
        throw error;
    }
};

export const connectDB = async () => {
    await connectPrisma();
};

export { connectPrisma };
export default connectDB;
