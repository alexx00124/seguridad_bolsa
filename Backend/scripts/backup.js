import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Script para crear backup de la base de datos SQLite
 */
const createBackup = () => {
    try {
        const dbPath = process.env.DATABASE_URL?.replace('file:', '') || '/app/data/production.db';
        const backupDir = '/app/data/backups';
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupPath = path.join(backupDir, `backup-${timestamp}.db`);

        // Crear directorio de backups si no existe
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
        }

        // Copiar base de datos
        if (fs.existsSync(dbPath)) {
            fs.copyFileSync(dbPath, backupPath);
            console.log(`✅ Backup creado: ${backupPath}`);
            
            // Limpiar backups antiguos (mantener solo los últimos 5)
            const backups = fs.readdirSync(backupDir)
                .filter(file => file.startsWith('backup-') && file.endsWith('.db'))
                .sort()
                .reverse();
            
            if (backups.length > 5) {
                backups.slice(5).forEach(backup => {
                    const oldBackupPath = path.join(backupDir, backup);
                    fs.unlinkSync(oldBackupPath);
                    console.log(`🗑️ Backup antiguo eliminado: ${backup}`);
                });
            }
        } else {
            console.error('❌ Base de datos no encontrada:', dbPath);
        }
    } catch (error) {
        console.error('❌ Error creando backup:', error);
    }
};

// Ejecutar backup si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
    createBackup();
}

export { createBackup };