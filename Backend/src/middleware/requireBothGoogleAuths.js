/*
Este archivo implementa middlewares para verificar que un usuario haya completado tanto la autenticación con Google OAuth como la autorización de Google Drive antes de permitir el acceso a ciertas funcionalidades.
*/

import { prisma } from '../../config/database.js';

/**
 * Middleware que valida que el usuario tenga ambas autenticaciones de Google completadas:
 * 1. Google OAuth (googleAuthCompleted = true)
 * 2. Google Drive OAuth (googleDriveLinked = true)
 * 
 * Si alguna falta, retorna error 403 con instrucciones específicas
 */
export const requireBothGoogleAuths = async (req, res, next) => {
  try {
    const userId = req.user?.id;  // Intenta obtener el ID del usuario autenticado y verifica que exista
    if (!userId) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    // Obtener estado de ambas autenticaciones
    const usuario = await prisma.usuarioInfo.findUnique({
      where: { id: userId },
      select: {
        googleAuthCompleted: true,
        googleDriveLinked: true,
        email: true
      }
    });

    if (!usuario) { // Respuesta de error si no consigue la informacion solicitada
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Validar Google OAuth
    if (!usuario.googleAuthCompleted) {
      return res.status(403).json({
        error: 'Autenticación Google OAuth incompleta',
        code: 'GOOGLE_AUTH_REQUIRED',
        message: 'Debes completar la autenticación con Google OAuth',
        action: 'Inicia sesión nuevamente con Google'
      });
    }

    // Validar Google Drive OAuth
    // Reemplazar la validación simple por validación en tiempo real
    if (!usuario.googleDriveLinked) {
    // Verificar tokens en tiempo real antes de rechazar
    try {
    const { drive } = await GoogleDriveService.getAuthorizedDriveForUser(req, userId);
    await drive.about.get({ fields: 'user' });
    
    // Tokens válidos, actualizar estado
    await prisma.usuarioInfo.update({
      where: { id: userId },
      data: { googleDriveLinked: true }
    });
    } catch {
    // Tokens inválidos, mantener estado false
    return res.status(403).json({
      error: 'Autorización Google Drive requerida',
      code: 'GOOGLE_DRIVE_AUTH_REQUIRED',
      message: 'Debes autorizar el acceso a Google Drive para continuar',
      action: 'Visita /api/auth/google/drive/url para autorizar Google Drive'
    });
    }
    }

    // Ambas autenticaciones completadas, continuar
    next();
  } catch (error) {
    console.error('Error en requireBothGoogleAuths:', error);
    res.status(500).json({ 
      error: 'Error verificando autenticaciones de Google',
      details: error.message 
    });
  }
};

/**
 * Middleware más permisivo que solo verifica Google OAuth
 * Útil para rutas que no requieren Google Drive pero sí autenticación básica
 */
export const requireGoogleAuth = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    const usuario = await prisma.usuarioInfo.findUnique({
      where: { id: userId },
      select: { googleAuthCompleted: true }
    });

    if (!usuario?.googleAuthCompleted) {
      return res.status(403).json({
        error: 'Autenticación Google OAuth requerida',
        code: 'GOOGLE_AUTH_REQUIRED',
        action: 'Inicia sesión con Google'
      });
    }

    next();
  } catch (error) {
    console.error('Error en requireGoogleAuth:', error);
    res.status(500).json({ error: 'Error verificando autenticación Google' });
  }
};