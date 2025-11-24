import multer from 'multer';    // Libreria para manejo de subida de archivos
import { GoogleDriveService } from '../services/googleDriveService.js';
import { prisma } from '../../config/database.js';

const storage = multer.memoryStorage(); // Configuracion de Multer para almacenar archivos en memoria con limite de  2MB
export const upload = multer({ 
    storage,
    limits: {
        fileSize: 2 * 1024 * 1024 // 2MB máximo para imágenes de perfil
    }
});

export const uploadProfileImage = [
    // Cambiar el nombre del campo esperado a 'profileImage' para alinear con el frontend
    upload.single('profileImage'),
    async (req, res) => {
        try {
            if (!req.file) return res.status(400).json({ error: 'Archivo requerido' });
            
            // Validar tipos MIME permitidos para imágenes de perfil (solo JPEG, JPG y PNG)
            const allowedImageTypes = ['image/jpeg', 'image/png'];
            if (!allowedImageTypes.includes(req.file.mimetype)) {
                return res.status(400).json({ 
                    error: 'Tipo de archivo no permitido. Solo se permiten: JPEG, JPG, PNG' 
                });
            }
            
            // Validar tamaño del archivo (2MB máximo)
            const maxSize = 2 * 1024 * 1024; // 2MB
            if (req.file.size > maxSize) {
                return res.status(400).json({ 
                    error: 'El archivo es demasiado grande. Tamaño máximo permitido: 2MB' 
                });
            }
            
            const folderId = await GoogleDriveService.ensureUserFolder(req, req.user.id);
            const file = await GoogleDriveService.uploadFile(req, {
                userId: req.user.id,
                buffer: req.file.buffer,
                mimeType: req.file.mimetype,
                fileName: `profile_${req.user.id}_${Date.now()}`,
                folderId
            });

            // Guardar fileId en perfil.imagenPerfil
            const urlOrId = file.id; // puedes optar por guardar webViewLink si quieres
            await prisma.usuarioPerfil.upsert({
                where: { usuarioId: req.user.id },
                update: { imagenPerfil: urlOrId },
                create: { usuarioId: req.user.id, imagenPerfil: urlOrId }
            });

            res.json({ success: true, fileId: file.id });
        } catch (e) {
            console.error('Error subiendo imagen de perfil:', e);
            if (e?.response?.status === 403) {
                return res.status(400).json({
                    error: 'Permisos insuficientes en Google Drive para modo no visible (appDataFolder). Vuelve a vincular tu cuenta visitando /api/auth/google/drive/url.'
                });
            }
            res.status(500).json({ error: 'No se pudo subir la imagen de perfil' });
        }
    }
];

export const getProfileImage = async (req, res) => {
    try {
        const userId = parseInt(req.params.userId, 10);
        if (req.user.id !== userId) return res.status(403).json({ error: 'No autorizado' });

        const perfil = await prisma.usuarioPerfil.findUnique({ where: { usuarioId: userId } });
        if (!perfil || !perfil.imagenPerfil) return res.status(404).json({ error: 'Imagen no encontrada' });

        // Verificar si es una URL de Google Photos o un fileId de Google Drive
        if (perfil.imagenPerfil.startsWith('https://')) {
            // Es una URL de Google Photos, redirigir directamente
            return res.redirect(perfil.imagenPerfil);
        }

        // Es un fileId de Google Drive, obtener el stream
        const stream = await GoogleDriveService.getFileStream(req, userId, perfil.imagenPerfil);
        stream.on('error', (err) => {
            console.error('Error leyendo imagen de Drive:', err);
            res.status(500).end();
        });
        stream.pipe(res);
    } catch (e) {
        console.error('Error obteniendo imagen de perfil:', e);
        if (e?.response?.status === 403) {
            return res.status(400).json({
                error: 'Permisos insuficientes en Google Drive para modo no visible (appDataFolder). Vuelve a vincular tu cuenta visitando /api/auth/google/drive/url.'
            });
        }
        res.status(500).json({ error: 'No se pudo obtener la imagen de perfil' });
    }
};

export const deleteProfileImage = async (req, res) => {
    try {
        const perfil = await prisma.usuarioPerfil.findUnique({ where: { usuarioId: req.user.id } });
        if (perfil?.imagenPerfil) {
            await GoogleDriveService.deleteFile(req, req.user.id, perfil.imagenPerfil);
            await prisma.usuarioPerfil.update({ where: { usuarioId: req.user.id }, data: { imagenPerfil: null } });
        }
        res.json({ success: true });
    } catch (e) {
        console.error('Error eliminando imagen de perfil:', e);
        if (e?.response?.status === 403) {
            return res.status(400).json({
                error: 'Permisos insuficientes en Google Drive para modo no visible (appDataFolder). Vuelve a vincular tu cuenta visitando /api/auth/google/drive/url.'
            });
        }
        res.status(500).json({ error: 'No se pudo eliminar la imagen de perfil' });
    }
};

export const uploadCurriculumFile = [
    upload.single('file'),
    async (req, res) => {
        try {
            if (!req.file) return res.status(400).json({ error: 'Archivo requerido' });
            if (!['application/pdf'].includes(req.file.mimetype)) {
                return res.status(400).json({ error: 'Solo se permiten archivos PDF para curriculum' });
            }

            const folderId = await GoogleDriveService.ensureUserFolder(req, req.user.id);
            const file = await GoogleDriveService.uploadFile(req, {
                userId: req.user.id,
                buffer: req.file.buffer,
                mimeType: req.file.mimetype,
                fileName: `cv_${req.user.id}_${Date.now()}`,
                folderId
            });

            // Guardar fileId en perfil.hojaDeVida
            await prisma.usuarioPerfil.upsert({
                where: { usuarioId: req.user.id },
                update: { hojaDeVida: file.id },
                create: { usuarioId: req.user.id, hojaDeVida: file.id }
            });

            res.json({ success: true, fileId: file.id });
        } catch (e) {
            console.error('Error subiendo curriculum:', e);
            if (e?.response?.status === 403) {
                return res.status(400).json({
                    error: 'Permisos insuficientes en Google Drive para modo no visible (appDataFolder). Vuelve a vincular tu cuenta visitando /api/auth/google/drive/url.'
                });
            }
            res.status(500).json({ error: 'No se pudo subir el curriculum' });
        }
    }
];

export const getCurriculumFile = async (req, res) => {
    try {
        const perfil = await prisma.usuarioPerfil.findUnique({ where: { usuarioId: req.user.id } });
        if (!perfil || !perfil.hojaDeVida) return res.status(404).json({ error: 'Archivo no encontrado' });

        // Verificar si es una URL o un fileId de Google Drive
        if (perfil.hojaDeVida.startsWith('https://')) {
            // Es una URL, redirigir directamente
            return res.redirect(perfil.hojaDeVida);
        }

        // Es un fileId de Google Drive, obtener el stream
        const stream = await GoogleDriveService.getFileStream(req, req.user.id, perfil.hojaDeVida);
        stream.on('error', (err) => {
            console.error('Error leyendo archivo de Drive:', err);
            res.status(500).end();
        });
        stream.pipe(res);
    } catch (e) {
        console.error('Error obteniendo curriculum:', e);
        if (e?.response?.status === 403) {
            return res.status(400).json({
                error: 'Permisos insuficientes en Google Drive para modo no visible (appDataFolder). Vuelve a vincular tu cuenta visitando /api/auth/google/drive/url.'
            });
        }
        res.status(500).json({ error: 'No se pudo obtener el curriculum' });
    }
};

export const deleteCurriculumFile = async (req, res) => {
    try {
        const perfil = await prisma.usuarioPerfil.findUnique({ where: { usuarioId: req.user.id } });
        if (perfil?.hojaDeVida) {
            await GoogleDriveService.deleteFile(req, req.user.id, perfil.hojaDeVida);
            await prisma.usuarioPerfil.update({ where: { usuarioId: req.user.id }, data: { hojaDeVida: null } });
        }
        res.json({ success: true });
    } catch (e) {
        console.error('Error eliminando curriculum:', e);
        if (e?.response?.status === 403) {
            return res.status(400).json({
                error: 'Permisos insuficientes en Google Drive para modo no visible (appDataFolder). Vuelve a vincular tu cuenta visitando /api/auth/google/drive/url.'
            });
        }
        res.status(500).json({ error: 'No se pudo eliminar el curriculum' });
    }
};