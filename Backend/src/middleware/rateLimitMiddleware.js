/**
 Este archivo define múltiples middlewares de limitación de tasa (rate limiting) para diferentes tipos de solicitudes,protegiendo la aplicación contra abusos y ataques de spam.
 */

import rateLimit from 'express-rate-limit'; //Importa la función de limitación de tasa de Express para implementar protección contra abusos

// Rate limiting general - más flexible
export const generalLimiter = rateLimit({   // Define un middleware de limitación general que permite 300 solicitudes por IP en una ventana de 15 minutos
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 300, // 300 requests por IP cada 15 minutos (más flexible)
    message: {
        error: 'Demasiadas peticiones desde esta IP',
        message: 'Intenta de nuevo en 15 minutos'
    },
    standardHeaders: true,
    legacyHeaders: false,
    // Permitir más requests desde el frontend
    skip: (req) => {    // Configura una función para omitir la limitación de tasa para solicitudes que provienen de orígenes permitidos (definidosen variables de entorno)
        const allowedOrigins = process.env.FRONTEND_URLS?.split(",") || [];
        return allowedOrigins.includes(req.get('origin'));
    }
});

// Define un middleware de limitación específico para autenticación con configuraciones diferentes para solicitudes del frontend y otras fuentes.
export const authLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutos (ventana más corta)
    max: (req) => {
        // Más flexible para el frontend
        const allowedOrigins = process.env.FRONTEND_URLS?.split(",") || [];
        if (allowedOrigins.includes(req.get('origin'))) {
            return 15; // 15 intentos desde el frontend
        }
        return 5; // 5 intentos desde otras fuentes
    },
    message: {
        error: 'Demasiados intentos de autenticación',
        message: 'Intenta de nuevo en 5 minutos'
    },
    skipSuccessfulRequests: true, // no contar requests exitosos
    handler: (req, res, next, options) => {
        console.warn(`🚨 Rate limit alcanzado para auth - IP: ${req.ip}, Origin: ${req.get('origin')}`);
        return res
            .status(options.statusCode || 429)
            .json(options.message || {
                error: 'Demasiados intentos de autenticación',
                message: 'Intenta de nuevo en 5 minutos'
            });
    }
});

// Rate limiting estricto para detectar ataques de spam
export const spamProtection = rateLimit({   // Define un middleware de protección contra spam que limita a 3 solicitudes por segundo
    windowMs: 1000, // 1 segundo
    max: 3, // máximo 3 requests por segundo
    message: {
        error: 'Detectado comportamiento sospechoso',
        message: 'Demasiadas peticiones muy rápidas'
    },
    standardHeaders: false,
    legacyHeaders: false,
    // Solo aplicar a rutas sensibles
    skip: (req) => {
        const sensitivePaths = ['/auth/login', '/auth/register', '/auth/reset-password'];
        return !sensitivePaths.some(path => req.path.includes(path));
    }
});

// Rate limiting para APIs - más permisivo
export const apiLimiter = rateLimit({   // Define un middleware de limitación para API generales con configuraciones más permisivas
    windowMs: 1 * 60 * 1000, // 1 minuto
    max: 60, // 60 requests por minuto (más flexible)
    message: {
        error: 'Límite de API excedido',
        message: 'Intenta de nuevo en 1 minuto'
    },
    // Más permisivo para el frontend
    skip: (req) => {
        const allowedOrigins = process.env.FRONTEND_URLS?.split(",") || [];
        return allowedOrigins.includes(req.get('origin'));
    }
});

// Rate limiting para uploads - más flexible
export const uploadLimiter = rateLimit({  // Define un middleware de limitación específico para subidas de archivos con diferentes límites según el origen de la solicitud
    windowMs: 60 * 60 * 1000, // 1 hora
    max: (req) => {
        const allowedOrigins = process.env.FRONTEND_URLS?.split(",") || [];
        if (allowedOrigins.includes(req.get('origin'))) {
            return 50; // 50 uploads por hora desde el frontend
        }
        return 10; // 10 uploads desde otras fuentes
    },
    message: {
        error: 'Límite de uploads excedido',
        message: 'Has alcanzado el límite de uploads por hora'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Rate limiting para reset de contraseña
export const passwordResetLimiter = rateLimit({  // Define un middleware de limitación específico para solicitudes de restablecimiento de contraseña
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 10, // máximo 10 intentos de reset por IP cada 15 minutos
    message: {
        error: 'Demasiados intentos de reset de contraseña',
        message: 'Intenta de nuevo en 15 minutos'
    },
    skipSuccessfulRequests: true
});

// Middleware combinado para rutas de autenticación
export const combinedAuthLimiter = (req, res, next) => {  // Define un middleware combinado que aplica primero la protección contra spam y luego la limitación normal para autenticación
    // Primero aplicar protección anti-spam
    spamProtection(req, res, (err) => {
        if (err) return next(err);
        // Luego aplicar rate limiting normal
        authLimiter(req, res, next);
    });
};