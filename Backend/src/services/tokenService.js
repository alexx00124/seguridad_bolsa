import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database.js';
import crypto from 'crypto';

export class TokenService {
    // Generar token permanente (sin expiración)
    static generatePermanentToken(user, deviceFingerprint) {
        return jwt.sign(
            { 
                userId: user.id, 
                email: user.email,
                deviceFingerprint: deviceFingerprint,
                tokenType: 'permanent'
            },
            process.env.SECRETKEY_USER
            // Sin expiresIn = token permanente
        );
    }

    // Generar huella digital del dispositivo
    static generateDeviceFingerprint(userAgent, ipAddress) {
        const deviceString = `${userAgent || 'unknown'}_${ipAddress || 'unknown'}`;
        return crypto.createHash('sha256').update(deviceString).digest('hex');
    }

    // Método legacy mantenido para compatibilidad (pero no se usará)
    static generateAccessToken(user) {
        return jwt.sign(
            { userId: user.id, email: user.email },
            process.env.SECRETKEY_USER,
            { expiresIn: '1h' }
        );
    }

    // Método legacy mantenido para compatibilidad (pero no se usará)
    static generateRefreshToken(user) {
        return jwt.sign(
            { userId: user.id },
            process.env.SECRETKEY_USER,
            { expiresIn: '7d' }
        );
    }

    static generatePasswordResetToken() {
        return crypto.randomBytes(32).toString('hex');
    }

    // Guardar token permanente con información del dispositivo
    static async savePermanentToken(userId, token, userAgent, ipAddress, deviceFingerprint) {
        // Primero revocar todos los tokens existentes del usuario en este dispositivo
        await this.revokeDeviceTokens(userId, deviceFingerprint);
        
        return await prisma.token.create({
            data: {
                usuarioId: userId,
                token,
                type: 'permanent',
                userAgent,
                ipAddress,
                deviceFingerprint,
                expiresAt: null, // Token permanente
                revoked: false
            }
        });
    }

    // Método legacy mantenido para compatibilidad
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

    // Revocar tokens de un dispositivo específico
    static async revokeDeviceTokens(userId, deviceFingerprint) {
        return await prisma.token.updateMany({
            where: { 
                usuarioId: userId, 
                deviceFingerprint: deviceFingerprint,
                revoked: false 
            },
            data: { revoked: true }
        });
    }

    // Revocar todos los tokens de un usuario (todos los dispositivos)
    static async revokeAllUserTokens(userId, type = null) {
        const where = { usuarioId: userId, revoked: false };
        if (type) where.type = type;
        
        return await prisma.token.updateMany({
            where,
            data: { revoked: true }
        });
    }

    // Validar token permanente
    static async validatePermanentToken(token) {
        const tokenRecord = await prisma.token.findUnique({
            where: { token },
            include: { usuario: { include: { role: true } } }
        });

        // Para tokens permanentes, solo verificar que exista y no esté revocado
        if (!tokenRecord || tokenRecord.revoked || tokenRecord.type !== 'permanent') {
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