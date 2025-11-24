/*
    Este archivo implementa un middleware que verifica en tiempo real si los tokens de Google Drive de un usuario son válidos antes de permitir el acceso a funcionalidades de Google Drive.
*/

import { GoogleDriveService } from '../services/googleDriveService.js';
import { prisma } from '../../config/database.js';

export const validateGoogleDriveTokens = async (req, res, next) => {    // Exporta un middleware para validar tokens de Google Drive en tiempo real.
    try {
        const userId = req.user?.id;    // Verifica el usuario autenticado
        if (!userId) {
            return res.status(401).json({ error: 'No autenticado' });
        }

        // Verificar existencia de tokens
        const refresh = await prisma.token.findFirst({
            where: { usuarioId: userId, type: 'google_refresh', revoked: false },
            orderBy: { createdAt: 'desc' }
        });

        if (!refresh) {
            // Actualizar estado en BD
            await prisma.usuarioInfo.update({
                where: { id: userId },
                data: { googleDriveLinked: false }
            }).catch(() => { });

            return res.status(403).json({
                error: 'Google Drive no vinculado',
                code: 'GOOGLE_DRIVE_NOT_LINKED',
                message: 'Debes autorizar el acceso a Google Drive',
                action: 'Visita /api/auth/google/drive/url para autorizar'
            });
        }

        try {
            // VALIDACIÓN EN TIEMPO REAL: Intentar hacer una llamada mínima a Google Drive
            const { drive } = await GoogleDriveService.getAuthorizedDriveForUser(req, userId);

            // Hacer una llamada simple para verificar que los tokens funcionan
            await drive.about.get({ fields: 'user' });

            // Si llegamos aquí, los tokens son válidos
            console.log('✅ Tokens de Google Drive válidos para usuario:', userId);
            next();

        } catch (tokenError) {
            console.log('❌ Tokens de Google Drive inválidos:', tokenError.message);

            // Los tokens fueron revocados o son inválidos
            // Marcar tokens como revocados y actualizar estado
            await prisma.token.updateMany({
                where: { usuarioId: userId, type: { in: ['google_access', 'google_refresh'] } },
                data: { revoked: true }
            });

            await prisma.usuarioInfo.update({
                where: { id: userId },
                data: { googleDriveLinked: false }
            });

            return res.status(403).json({
                error: 'Permisos de Google Drive revocados',
                code: 'GOOGLE_DRIVE_REVOKED',
                message: 'Los permisos de Google Drive han sido revocados desde tu cuenta de Google',
                details: 'Debes volver a autorizar el acceso a Google Drive',
                action: 'Visita /api/auth/google/drive/url para re-autorizar'
            });
        }

    } catch (error) {
        console.error('Error validando tokens de Google Drive:', error);
        res.status(500).json({
            error: 'Error verificando permisos de Google Drive',
            details: error.message
        });
    }
};