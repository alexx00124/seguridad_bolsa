/**
  Este archivo implementa un middleware que verifica si un usuario tiene vinculada su cuenta de Google Drive antes de permitir el acceso a funcionalidades relacionadas con el servicio de Google
  Drive.
 */

import { prisma } from '../../config/database.js';

// Verifica que el usuario tenga la cuenta de Google Drive vinculada (refresh token guardado)
export const ensureDriveLinked = async (req, res, next) => {  // Función middleware que verifica la vinculación con Google Drive.
  try {
    const userId = req.user?.id; //Intenta obtener el ID del usuario autenticado de la solicitud
    if (!userId) return res.status(401).json({ error: 'No autenticado' });    // Respuesta de error

    // Consulta la base de datos buscando tokens de tipo google_refresh no revocados para el usuario, ordenados por creación descendente (el más reciente primero)
    const refresh = await prisma.token.findFirst({  
      where: { usuarioId: userId, type: 'google_refresh', revoked: false },
      orderBy: { createdAt: 'desc' }
    });

    // Si no se encuentra un token de actualización válido, actualiza el estado de vinculación de Google Drive a falso en la base de datos (usando .catch() para ignorar posibles errores)
    if (!refresh) { 
      await prisma.usuarioInfo.update({ where: { id: userId }, data: { googleDriveLinked: false } }).catch(() => {});
      return res.status(400).json({
        error: 'Cuenta de Google Drive no vinculada',
        action: 'Visita /api/auth/google/drive/url para vincular tu cuenta (requiere estar autenticado)'
      });
    }

    next();
  } catch (e) {
    console.error('Error en ensureDriveLinked:', e);
    res.status(500).json({ error: 'Error verificando vinculación con Google Drive' });
  }
};