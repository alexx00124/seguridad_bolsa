import cron from 'node-cron';
import { createBackup } from './backup.js';

// Backup automático cada 6 horas
cron.schedule('0 */6 * * *', () => {
    console.log('🔄 Ejecutando backup automático...');
    createBackup();
});

console.log('⏰ Sistema de backup automático iniciado');