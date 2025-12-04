import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database.js';
import crypto from 'crypto';
import { TokenType } from '@prisma/client';   // 👈 IMPORTANTE

export class TokenService {

    static generatePermanentToken(user, deviceFingerprint) {
        return jwt.sign(
            { 
                userId: user.id,
                email: user.email,
                deviceFingerprint,
                tokenType: 'PERMANENT'  // 👈 OPCIONAL PERO RECOMENDADO
            },
            process.env.SECRETKEY_USER
        );
    }

    static generateDeviceFingerprint(userAgent, ipAddress) {
        const deviceString = `${userAgent || 'unknown'}_${ipAddress || 'unknown'}`;
        return crypto.createHash('sha256').update(deviceString).digest('hex');
    }

    static async savePermanentToken(userId, token, userAgent, ipAddress, deviceFingerprint) {
        await this.revokeDeviceTokens(userId, deviceFingerprint);

        return await prisma.token.create({
            data: {
                usuarioId: userId,
                token,
                type: TokenType.PERMANENT,   // 👈 FIX FINAL
                userAgent,
                ipAddress,
                deviceFingerprint,
                expiresAt: null,
                revoked: false
            }
        });
    }

    static async saveToken(userId, token, type, userAgent, ipAddress, expiresIn) {
        const expiresAt = new Date(Date.now() + expiresIn);

        return await prisma.token.create({
            data: {
                usuarioId: userId,
                token,
                type,
                userAgent,
                ipAddress,
                expiresAt
            }
        });
    }

    static async revokeToken(token) {
        return await prisma.token.updateMany({
            where: { token, revoked: false },
            data: { revoked: true }
        });
    }

    static async revokeDeviceTokens(userId, deviceFingerprint) {
        return await prisma.token.updateMany({
            where: { 
                usuarioId: userId, 
                deviceFingerprint,
                revoked: false 
            },
            data: { revoked: true }
        });
    }

    static async revokeAllUserTokens(userId, type = null) {
        const where = { usuarioId: userId, revoked: false };
        if (type) where.type = type;

        return await prisma.token.updateMany({
            where,
            data: { revoked: true }
        });
    }

    static async validatePermanentToken(token) {
        const tokenRecord = await prisma.token.findUnique({
            where: { token },
            include: { usuario: { include: { role: true } } }
        });

        if (!tokenRecord || tokenRecord.revoked || tokenRecord.type !== TokenType.PERMANENT) {
            return null;
        }

        return tokenRecord;
    }

    static async cleanExpiredTokens() {
        return await prisma.token.deleteMany({
            where: {
                OR: [
                    { expiresAt: { lt: new Date() } },
                    { revoked: true }
                ]
            }
        });
    }
}
