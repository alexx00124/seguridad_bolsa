import { prisma } from "../config/database.js";

async function main() {
    const roles = ['usuario', 'admin'];

    // Al inicio del archivo, agregar verificación
    try {
        // Verificar si ya existen roles
        const existingRoles = await prisma.role.count();
        if (existingRoles > 0) {
            console.log('✅ Roles ya existen, omitiendo inicialización');
            return;
        }

        for (const roleName of roles) {
            const existingRole = await prisma.role.findUnique({
                where: { name: roleName },
            });

            if (existingRole) {
                console.log(`🔎 El rol "${roleName}" ya existe con ID: ${existingRole.id}`);
            } else {
                const newRole = await prisma.role.create({
                    data: { name: roleName },
                });
                console.log(`✅ Rol "${roleName}" creado con ID: ${newRole.id}`);
            }
        }
        console.log('🎉 Inicialización de roles completada');
    } catch (error) {
        console.log('⚠️ Error al verificar/crear roles:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((error) => {
    console.error('❌ Error fatal:', error);
    process.exit(1);
});