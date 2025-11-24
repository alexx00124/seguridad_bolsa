/*
Este archivo implementa middlewares para la autenticación de usuarios y control de roles, gestionando tokens JWT y proporcionando un sistema básico de caché para mejorar el rendimiento.
*/

import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database.js';
import { TokenService } from '../services/tokenService.js';

// Caché en memoria para usuarios autenticados (2 minutos de TTL)
const userCache = new Map();
const USER_CACHE_TTL = 2 * 60 * 1000; // 2 minutos

export const authenticateToken = async (req, res, next) => {
    // Intentar obtener token permanente de cookies primero, luego de headers
    let token = req.cookies.permanentToken;
    
    if (!token) {
        const authHeader = req.headers['authorization'];
        token = authHeader && authHeader.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ error: 'Token de acceso requerido' });
    }

    try {
        const decoded = jwt.verify(token, process.env.SECRETKEY_USER);
        
        // Verificar caché primero
        const cacheKey = `token_${token}`;
        const cached = userCache.get(cacheKey);
        
        if (cached && (Date.now() - cached.timestamp) < USER_CACHE_TTL) {
            req.user = cached.user;
            return next();
        }
        
        // Validar token permanente usando el nuevo método
        const tokenRecord = await TokenService.validatePermanentToken(token);

        if (!tokenRecord) {
            // Limpiar del caché si existe
            userCache.delete(cacheKey);
            return res.status(403).json({ error: 'Token inválido o revocado' });
        }

        // Guardar en caché
        userCache.set(cacheKey, {
            user: tokenRecord.usuario,
            timestamp: Date.now()
        });

        // Limpiar caché antiguo periódicamente
        if (userCache.size > 500) {
            const oldEntries = Array.from(userCache.entries())
                .filter(([, value]) => (Date.now() - value.timestamp) > USER_CACHE_TTL);
            oldEntries.forEach(([key]) => userCache.delete(key));
        }

        req.user = tokenRecord.usuario;
        next();
    } catch (error) {
        return res.status(403).json({ error: 'Token inválido' });
    }
};

export const requireRole = (roles) => {
    return async (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Usuario no autenticado' });
        }

        const userWithRole = await prisma.usuarioInfo.findUnique({
            where: { id: req.user.id },
            include: { role: true }
        });

        if (!roles.includes(userWithRole.role.name)) {
            return res.status(403).json({ error: 'Permisos insuficientes' });
        }

        next();
    };
};

export const optionalAuth = async (req, res, next) => {
    // Intentar obtener token de cookies primero, luego de headers
    let token = req.cookies.accessToken;
    
    if (!token) {
        const authHeader = req.headers['authorization'];
        token = authHeader && authHeader.split(' ')[1];
    }

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.SECRETKEY_USER);  // Verifica si no hay un token, luego intenta verificarlo como clave secreta
            const tokenRecord = await prisma.token.findUnique({ // Consulta para obtener el token de la BD y el usuario asociado
                where: { token },
                include: { usuario: { include: { role: true } } }
            }); 

            if (tokenRecord && !tokenRecord.revoked && new Date() <= tokenRecord.expiresAt) {   // Si el token existe, no está revocado y no ha expirado, asigna al usuario a la solicitud
                req.user = tokenRecord.usuario;
            }
        } catch (error) {
            // Token inválido, pero continuamos sin usuario
        }
    }
    
    next();
};