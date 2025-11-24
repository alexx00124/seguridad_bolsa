import fs from 'fs';    //Importa el módulo de sistema de archivos de Node.js.
import path from 'path';    //Importa el modulo de la manipulacion de rutas
import { createBackup } from '../../scripts/backup.js';

export const downloadBackup = async (req, res) => {     // Funcion exportada para descargar una copia de seguridad
    try {
        // Crear backup fresco
        createBackup(); // Ejecuta la creacion de una copia de seguridad actualizada
        
        const backupDir = '/app/data/backups';  // Lee el directorio de backups 
        const backups = fs.readdirSync(backupDir)   // Filtro de archivos que comiencen con backup y termine en .db
            .filter(file => file.startsWith('backup-') && file.endsWith('.db'))
            .sort()
            .reverse();
        
        if (backups.length === 0) {     // Verifica que existan backups respondiendo con un error 404
            return res.status(404).json({ error: 'No hay backups disponibles' });
        }
        
        const latestBackup = path.join(backupDir, backups[0]);  // Construye la ruta completa al backup más reciente
        
        res.download(latestBackup, `backup-${new Date().toISOString().split('T')[0]}.db`);
    } catch (error) {
        console.error('Error descargando backup:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};