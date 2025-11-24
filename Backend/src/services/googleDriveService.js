import { google } from 'googleapis';
import { prisma } from '../../config/database.js';
import { Readable } from 'stream';

const DRIVE_SCOPES = process.env.GDRIVE_USE_APPDATA === 'true'
  ? [
    'https://www.googleapis.com/auth/drive.appdata',
    'https://www.googleapis.com/auth/userinfo.email'
  ]
  : [
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/userinfo.email'
  ];

function getRedirectUri(req) {
  const protocol = (req.headers['x-forwarded-proto'] || req.protocol || 'http');
  const host = req.get('host');
  return `${protocol}://${host}/api/auth/google/drive/callback`;
}

export class GoogleDriveService {
  static getOAuthClient(req) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = getRedirectUri(req);

    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
    return oauth2Client;
  }

  static async getTokensFromDatabase(userId) {
    try {
      const accessToken = await prisma.token.findFirst({
        where: {
          usuarioId: userId,
          type: 'google_access',
          expiresAt: { gt: new Date() }
        }
      });

      const refreshToken = await prisma.token.findFirst({
        where: {
          usuarioId: userId,
          type: 'google_refresh',
          expiresAt: { gt: new Date() }
        }
      });

      if (!refreshToken) {
        return null;
      }

      return {
        access_token: accessToken?.token,
        refresh_token: refreshToken?.token,
        expiry_date: accessToken?.expiresAt?.getTime()
      };
    } catch (error) {
      console.error('Error getting tokens from database:', error);
      return null;
    }
  }

  /**
   * Valida el estado actual de Google Drive para un usuario
   * Verifica si los tokens siguen siendo válidos y actualiza el estado en la BD
   */
  static async validateGoogleDriveStatus(req, userId) {
    try {
      // Obtener información del usuario (UsuarioInfo es el modelo base)
      const usuarioInfo = await prisma.usuarioInfo.findUnique({
        where: { id: userId }
      });

      if (!usuarioInfo) {
        return { isValid: false, shouldUpdate: true, newStatus: false };
      }

      // Si no tiene googleDriveLinked, no hay nada que validar
      if (!usuarioInfo.googleDriveLinked) {
        return { isValid: false, shouldUpdate: false, newStatus: false };
      }

      // Intentar obtener tokens y hacer una llamada de prueba
      const tokens = await this.getTokensFromDatabase(userId);

      if (!tokens || !tokens.refresh_token) {
        console.log(`❌ No valid tokens found for user ${userId}`);
        await this.markDriveAsUnlinked(userId);
        return { isValid: false, shouldUpdate: true, newStatus: false };
      }

      // Intentar hacer una llamada simple a Google Drive API
      try {
        const oauth2Client = this.getOAuthClient(req);
        oauth2Client.setCredentials(tokens);

        const drive = google.drive({ version: 'v3', auth: oauth2Client });
        await drive.about.get({ fields: 'user' });

        console.log(`✅ Google Drive status validated for user ${userId}: valid`);
        return { isValid: true, shouldUpdate: false, newStatus: true };

      } catch (apiError) {
        if (apiError.code === 401 || apiError.message.includes('invalid_grant')) {
          console.log(`❌ Google Drive tokens revoked for user ${userId}`);
          await this.markDriveAsUnlinked(userId);
          return { isValid: false, shouldUpdate: true, newStatus: false };
        }
        throw apiError;
      }

    } catch (error) {
      console.error('❌ Error validating Google Drive status:', error);
      // En caso de error, marcamos como inválido para forzar re-autorización
      return { isValid: false, shouldUpdate: true, newStatus: false };
    }
  }

  static generateAuthUrl(req) {
    const oauth2Client = this.getOAuthClient(req);
    return oauth2Client.generateAuthUrl({
      access_type: 'offline', // para obtener refresh_token
      prompt: 'consent',      // forzar prompt para refresh_token consistente
      scope: DRIVE_SCOPES
    });
  }

  static async exchangeCodeForTokens(req, code) {
    const oauth2Client = this.getOAuthClient(req);
    const { tokens } = await oauth2Client.getToken(code);
    return tokens; // { access_token, refresh_token, expiry_date, scope, token_type }
  }

  static async saveGoogleTokens(userId, tokens, userAgent, ipAddress) {
    // Limpiar tokens anteriores de Google de este usuario
    await prisma.token.deleteMany({
      where: { usuarioId: userId, type: { in: ['google_access', 'google_refresh'] } }
    });

    const now = Date.now();
    const accessExpiry = tokens.expiry_date ? new Date(tokens.expiry_date) : new Date(now + 55 * 60 * 1000);

    if (tokens.access_token) {
      await prisma.token.create({
        data: {
          usuarioId: userId,
          token: tokens.access_token,
          type: 'google_access',
          userAgent,
          ipAddress,
          expiresAt: accessExpiry
        }
      });
    }

    if (tokens.refresh_token) {
      // Por convención, ponemos expiración larga (1 año) si Google no la provee
      const oneYear = 365 * 24 * 60 * 60 * 1000;
      await prisma.token.create({
        data: {
          usuarioId: userId,
          token: tokens.refresh_token,
          type: 'google_refresh',
          userAgent,
          ipAddress,
          expiresAt: new Date(now + oneYear)
        }
      });
    }
  }

  static async getAuthorizedDriveForUser(req, userId) {
    try {
      const oauth2Client = this.getOAuthClient(req);
      const tokens = await this.getTokensFromDatabase(userId);

      if (!tokens || !tokens.refresh_token) {
        // Marcar como desvinculado inmediatamente
        await this.markDriveAsUnlinked(userId);
        throw new Error('No Google Drive tokens found');
      }

      oauth2Client.setCredentials(tokens);

      // Intentar una operación simple para validar tokens
      const drive = google.drive({ version: 'v3', auth: oauth2Client });
      await drive.about.get({ fields: 'user' }); // Operación mínima de validación

      return { drive, oauth2Client };
    } catch (error) {
      if (error.code === 401 || error.message.includes('invalid_grant')) {
        // Token revocado o inválido - marcar como desvinculado
        await this.markDriveAsUnlinked(userId);
        throw new Error('Google Drive access revoked');
      }
      throw error;
    }
  }

  static async markDriveAsUnlinked(userId) {
    await prisma.usuarioInfo.update({
      where: { id: userId },
      data: { googleDriveLinked: false }
    });

    // Opcional: eliminar tokens inválidos
    await prisma.token.deleteMany({
      where: { usuarioId: userId, type: { in: ['google_access', 'google_refresh'] } }
    });
  }

  static async ensureUserFolder(req, userId) {
    // Si queremos ocultar archivos completamente del UI de Drive, usamos appDataFolder
    if (process.env.GDRIVE_USE_APPDATA === 'true') {
      return 'appDataFolder';
    }

    const { drive } = await this.getAuthorizedDriveForUser(req, userId);

    // Buscamos una carpeta específica de la app para el usuario
    const folderName = process.env.GDRIVE_FOLDER_NAME || 'AppUploads';

    const list = await drive.files.list({
      q: `name = '${folderName.replace(/'/g, "\\'")}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
      fields: 'files(id, name)',
      spaces: 'drive'
    });

    if (list.data.files && list.data.files.length > 0) {
      return list.data.files[0].id;
    }

    // Crear carpeta (por defecto quedará en "Mi unidad")
    const folderRes = await drive.files.create({
      requestBody: {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder'
      },
      fields: 'id, name'
    });

    return folderRes.data.id;
  }

  static async uploadFile(req, { userId, buffer, mimeType, fileName, folderId }) {
    const { drive } = await this.getAuthorizedDriveForUser(req, userId);

    const media = { mimeType, body: Readable.from(buffer) };
    const requestBody = { name: fileName };
    if (folderId) requestBody.parents = [folderId];

    const res = await drive.files.create({
      media,
      requestBody,
      fields: 'id, name, webViewLink, webContentLink, mimeType'
    });

    return res.data; // { id, name, webViewLink, webContentLink, mimeType }
  }

  static async deleteFile(req, userId, fileId) {
    const { drive } = await this.getAuthorizedDriveForUser(req, userId);
    await drive.files.delete({ fileId });
  }

  static async getFileMetadata(req, userId, fileId) {
    const { drive } = await this.getAuthorizedDriveForUser(req, userId);
    const res = await drive.files.get({ fileId, fields: 'id, name, mimeType, size' });
    return res.data;
  }

  static async getFileStream(req, userId, fileId) {
    const { drive } = await this.getAuthorizedDriveForUser(req, userId);
    const res = await drive.files.get({ fileId, alt: 'media' }, { responseType: 'stream' });
    return res.data; // Readable stream
  }
}