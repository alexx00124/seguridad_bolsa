import { google } from 'googleapis';
import { prisma } from '../../config/database.js';
import { TokenType } from '@prisma/client';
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
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.get('host');
  return `${protocol}://${host}/api/auth/google/drive/callback`;
}

export class GoogleDriveService {
  static getOAuthClient(req) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      getRedirectUri(req)
    );
    return oauth2Client;
  }

  static async getTokensFromDatabase(userId) {
    try {
      const accessToken = await prisma.token.findFirst({
        where: {
          usuarioId: userId,
          type: TokenType.GOOGLE_ACCESS,
          expiresAt: { gt: new Date() }
        }
      });

      const refreshToken = await prisma.token.findFirst({
        where: {
          usuarioId: userId,
          type: TokenType.GOOGLE_REFRESH,
          expiresAt: { gt: new Date() }
        }
      });

      if (!refreshToken) return null;

      return {
        access_token: accessToken?.token,
        refresh_token: refreshToken?.token,
        expiry_date: accessToken?.expiresAt?.getTime()
      };
    } catch (error) {
      console.error("Error getting tokens from database:", error);
      return null;
    }
  }

  static generateAuthUrl(req) {
    const oauth2Client = this.getOAuthClient(req);
    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: DRIVE_SCOPES
    });
  }

  static async exchangeCodeForTokens(req, code) {
    const oauth2Client = this.getOAuthClient(req);
    const { tokens } = await oauth2Client.getToken(code);
    return tokens;
  }

  static async saveGoogleTokens(userId, tokens, userAgent, ipAddress) {
    // ELIMINAR TOKENS ANTERIORES
    await prisma.token.deleteMany({
      where: {
        usuarioId: userId,
        type: { in: [TokenType.GOOGLE_ACCESS, TokenType.GOOGLE_REFRESH] }
      }
    });

    const now = Date.now();
    const accessExpiry = tokens.expiry_date
      ? new Date(tokens.expiry_date)
      : new Date(now + 55 * 60 * 1000);

    if (tokens.access_token) {
      await prisma.token.create({
        data: {
          usuarioId: userId,
          token: tokens.access_token,
          type: TokenType.GOOGLE_ACCESS,
          userAgent,
          ipAddress,
          expiresAt: accessExpiry
        }
      });
    }

    if (tokens.refresh_token) {
      const oneYear = 365 * 24 * 60 * 60 * 1000;
      await prisma.token.create({
        data: {
          usuarioId: userId,
          token: tokens.refresh_token,
          type: TokenType.GOOGLE_REFRESH,
          userAgent,
          ipAddress,
          expiresAt: new Date(now + oneYear)
        }
      });
    }
  }

  static async markDriveAsUnlinked(userId) {
    await prisma.usuarioInfo.update({
      where: { id: userId },
      data: { googleDriveLinked: false }
    });

    await prisma.token.deleteMany({
      where: {
        usuarioId: userId,
        type: { in: [TokenType.GOOGLE_ACCESS, TokenType.GOOGLE_REFRESH] }
      }
    });
  }

  static async getAuthorizedDriveForUser(req, userId) {
    const oauth2Client = this.getOAuthClient(req);
    const tokens = await this.getTokensFromDatabase(userId);

    if (!tokens || !tokens.refresh_token) {
      await this.markDriveAsUnlinked(userId);
      throw new Error("No Google Drive tokens found");
    }

    oauth2Client.setCredentials(tokens);

    const drive = google.drive({ version: 'v3', auth: oauth2Client });
    await drive.about.get({ fields: "user" }); // Valida tokens

    return { drive, oauth2Client };
  }

  static async ensureUserFolder(req, userId) {
    if (process.env.GDRIVE_USE_APPDATA === 'true') {
      return "appDataFolder";
    }

    const { drive } = await this.getAuthorizedDriveForUser(req, userId);

    const folderName = process.env.GDRIVE_FOLDER_NAME || "AppUploads";

    const list = await drive.files.list({
      q: `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: "files(id)"
    });

    if (list.data.files?.length > 0) {
      return list.data.files[0].id;
    }

    const folder = await drive.files.create({
      requestBody: {
        name: folderName,
        mimeType: "application/vnd.google-apps.folder"
      },
      fields: "id"
    });

    return folder.data.id;
  }
}
