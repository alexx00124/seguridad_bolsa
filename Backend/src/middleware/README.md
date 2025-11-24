# Middleware Documentation

## Overview

The `Backend/src/middleware/` folder contains different files that implement specific functionalities in the HTTP request processing flow of the application. These middlewares handle critical aspects such as authentication, token verification, spam protection, and request validation.

## Detailed Analysis of Each File

### 1. `auth.js`

#### General Description
This file implements middlewares for user authentication and role control, managing JWT tokens and providing a basic caching system to improve performance.

#### Line-by-Line Explanation

```javascript
import jwt from 'jsonwebtoken';
```
Imports the `jsonwebtoken` library to handle JWT tokens.

```javascript
import { prisma } from '../../config/database.js';
```
Imports the Prisma instance to interact with the database.

```javascript
import { TokenService } from '../services/tokenService.js';
```
Imports the custom token service for specific validations.

```javascript
const userCache = new Map();
```
Initializes a map to cache authenticated users.

```javascript
const USER_CACHE_TTL = 2 * 60 * 1000; // 2 minutes
```
Defines the time-to-live for cached entries (2 minutes) in milliseconds.

```javascript
export const authenticateToken = async (req, res, next) => {
```
Exports the main authentication function that accepts a request (`req`), a response (`res`) and a `next` function to continue with the next middleware.

```javascript
let token = req.cookies.permanentToken;
```
Attempts to get a permanent token from the request cookies.

```javascript
if (!token) {
    const authHeader = req.headers['authorization'];
    token = authHeader && authHeader.split(' ')[1];
}
```
If there's no token in cookies, attempts to get it from the authorization header (format `Bearer <token>`).

```javascript
if (!token) {
    return res.status(401).json({ error: 'Token de acceso requerido' });
}
```
If no token is found, returns an authentication error (HTTP 401).

```javascript
try {
    const decoded = jwt.verify(token, process.env.SECRETKEY_USER);
```
Attempts to verify the validity of the JWT token using the secret key stored in environment variables.

```javascript
const cacheKey = `token_${token}`;
const cached = userCache.get(cacheKey);
```
Generates a key based on the token and checks if there's cached information.

```javascript
if (cached && (Date.now() - cached.timestamp) < USER_CACHE_TTL) {
    req.user = cached.user;
    return next();
}
```
If there's valid cached information, assigns the user to the request and continues with the next middleware.

```javascript
const tokenRecord = await TokenService.validatePermanentToken(token);
```
If there's no cache or it's expired, calls the service to validate the permanent token.

```javascript
if (!tokenRecord) {
    userCache.delete(cacheKey);
    return res.status(403).json({ error: 'Token inválido o revocado' });
}
```
If the token is not valid or has been revoked, removes any cache entry and returns a forbidden error (HTTP 403).

```javascript
userCache.set(cacheKey, {
    user: tokenRecord.usuario,
    timestamp: Date.now()
});
```
Saves the user information in the cache with the current timestamp.

```javascript
if (userCache.size > 500) {
    const oldEntries = Array.from(userCache.entries())
        .filter(([, value]) => (Date.now() - value.timestamp) > USER_CACHE_TTL);
    oldEntries.forEach(([key]) => userCache.delete(key));
}
```
If the cache size exceeds 500 entries, removes old entries.

```javascript
req.user = tokenRecord.usuario;
next();
```
Assigns the user to the request and continues with the next middleware.

```javascript
} catch (error) {
    return res.status(403).json({ error: 'Token inválido' });
}
```
If an error occurs while verifying the JWT (e.g., expired token or invalid signature), returns a forbidden error (HTTP 403).

```javascript
export const requireRole = (roles) => {
    return async (req, res, next) => {
```
Exports a function that returns a middleware to verify specific roles. It receives an array of valid roles.

```javascript
if (!req.user) {
    return res.status(401).json({ error: 'Usuario no autenticado' });
}
```
Verifies that there's an authenticated user in the request.

```javascript
const userWithRole = await prisma.usuarioInfo.findUnique({
    where: { id: req.user.id },
    include: { role: true }
});
```
Queries the database to get user information including their role.

```javascript
if (!roles.includes(userWithRole.role.name)) {
    return res.status(403).json({ error: 'Permisos insuficientes' });
}
```
Verifies if the user's role is included in the allowed roles. If not, returns a permissions error (HTTP 403).

```javascript
next();
```
If the user has the appropriate role, continues with the next middleware.

```javascript
export const optionalAuth = async (req, res, next) => {
```
Exports an optional authentication middleware that attempts to authenticate the user if a token is present, but doesn't fail if there isn't one.

```javascript
let token = req.cookies.accessToken;
```
Attempts to get an access token from the cookies.

```javascript
if (!token) {
    const authHeader = req.headers['authorization'];
    token = authHeader && authHeader.split(' ')[1];
}
```
If there's no token in cookies, attempts to get it from the authorization header.

```javascript
if (token) {
    try {
        const decoded = jwt.verify(token, process.env.SECRETKEY_USER);
```
If there is a token, attempts to verify it with the secret key.

```javascript
const tokenRecord = await prisma.token.findUnique({
    where: { token },
    include: { usuario: { include: { role: true } } }
});
```
Queries the database to get information about the token and the associated user.

```javascript
if (tokenRecord && !tokenRecord.revoked && new Date() <= tokenRecord.expiresAt) {
    req.user = tokenRecord.usuario;
}
```
If the token exists, is not revoked, and has not expired, assigns the user to the request.

```javascript
} catch (error) {
    // Token inválido, pero continuamos sin usuario
}
```
If the token is invalid, no user is assigned to the request but execution continues normally.

```javascript
next();
```
Continues with the next middleware regardless of the authentication result.

### 2. `googleDrive.js`

#### General Description
This file implements a middleware that verifies if a user has linked their Google Drive account before allowing access to Google Drive-related functionalities.

#### Line-by-Line Explanation

```javascript
import { prisma } from '../../config/database.js';
```
Imports the Prisma instance to interact with the database.

```javascript
export const ensureDriveLinked = async (req, res, next) => {
```
Exports a middleware function that verifies Google Drive linking.

```javascript
try {
    const userId = req.user?.id;
```
Attempts to get the authenticated user's ID from the request. The `?.` operator prevents errors if `req.user` is null or undefined.

```javascript
if (!userId) return res.status(401).json({ error: 'No autenticado' });
```
If there's no user ID, returns an authentication error (HTTP 401).

```javascript
const refresh = await prisma.token.findFirst({
    where: { usuarioId: userId, type: 'google_refresh', revoked: false },
    orderBy: { createdAt: 'desc' }
});
```
Queries the database looking for non-revoked `google_refresh` tokens for the user, ordered by creation descending (the most recent first).

```javascript
if (!refresh) {
    await prisma.usuarioInfo.update({ where: { id: userId }, data: { googleDriveLinked: false } }).catch(() => {});
```
If no valid refresh token is found, updates the Google Drive linking status to false in the database (using `.catch()` to ignore possible errors).

```javascript
return res.status(400).json({
    error: 'Cuenta de Google Drive no vinculada',
    action: 'Visita /api/auth/google/drive/url para vincular tu cuenta (requiere estar autenticado)'
});
```
Returns an error indicating that the account is not linked (HTTP 400) with instructions to re-link.

```javascript
next();
```
If there is a valid refresh token, continues with the next middleware.

```javascript
} catch (e) {
    console.error('Error en ensureDriveLinked:', e);
    res.status(500).json({ error: 'Error verificando vinculación con Google Drive' });
}
```
In case of an error during middleware execution, logs the error to console and returns an internal server error (HTTP 500).

### 3. `rateLimitMiddleware.js`

#### General Description
This file defines multiple rate limiting middlewares for different types of requests, protecting the application from abuse and spam attacks.

#### Line-by-Line Explanation

```javascript
import rateLimit from 'express-rate-limit';
```
Imports the rate limiting function from Express to implement abuse protection.

```javascript
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 300, // 300 requests per IP every 15 minutes (more flexible)
```
Defines a general rate limiting middleware that allows 300 requests per IP in a 15-minute window.

```javascript
message: {
    error: 'Demasiadas peticiones desde esta IP',
    message: 'Intenta de nuevo en 15 minutos'
},
```
Configures the error message to be sent when the request limit is reached.

```javascript
standardHeaders: true,
legacyHeaders: false,
```
Configures sending rate limiting headers according to modern HTTP standards.

```javascript
skip: (req) => {
    const allowedOrigins = process.env.FRONTEND_URLS?.split(",") || [];
    return allowedOrigins.includes(req.get('origin'));
}
```
Configures a function to skip rate limiting for requests from allowed origins (defined in environment variables).

```javascript
export const authLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes (shorter window)
    max: (req) => {
        const allowedOrigins = process.env.FRONTEND_URLS?.split(",") || [];
        if (allowedOrigins.includes(req.get('origin'))) {
            return 15; // 15 attempts from frontend
        }
        return 5; // 5 attempts from other sources
    },
```
Defines an authentication-specific rate limiting middleware with different configurations for frontend requests and other sources.

```javascript
message: {
    error: 'Demasiados intentos de autenticación',
    message: 'Intenta de nuevo en 5 minutos'
},
```
Configures the error message for authentication requests.

```javascript
skipSuccessfulRequests: true, // don't count successful requests
```
Configures to not count successful requests in the rate limit.

```javascript
handler: (req, res, next, options) => {
    console.warn(`🚨 Rate limit reached for auth - IP: ${req.ip}, Origin: ${req.get('origin')}`);
    return res
        .status(options.statusCode || 429)
        .json(options.message || {
            error: 'Demasiados intentos de autenticación',
            message: 'Intenta de nuevo en 5 minutos'
        });
}
```
Defines a custom handler for when the rate limit is reached, logging a warning and responding with HTTP 429 (Too Many Requests).

```javascript
export const spamProtection = rateLimit({
    windowMs: 1000, // 1 second
    max: 3, // maximum 3 requests per second
```
Defines a spam protection middleware that limits to 3 requests per second.

```javascript
message: {
    error: 'Detectado comportamiento sospechoso',
    message: 'Demasiadas peticiones muy rápidas'
},
```
Configures the error message for suspicious behavior.

```javascript
skip: (req) => {
    const sensitivePaths = ['/auth/login', '/auth/register', '/auth/reset-password'];
    return !sensitivePaths.some(path => req.path.includes(path));
}
```
Configures spam protection only for sensitive routes like authentication and registration.

```javascript
export const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 60, // 60 requests per minute (more flexible)
```
Defines a rate limiting middleware for general APIs with more permissive configurations.

```javascript
skip: (req) => {
    const allowedOrigins = process.env.FRONTEND_URLS?.split(",") || [];
    return allowedOrigins.includes(req.get('origin'));
}
```
Configures to skip rate limiting for allowed frontend requests.

```javascript
export const uploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: (req) => {
        const allowedOrigins = process.env.FRONTEND_URLS?.split(",") || [];
        if (allowedOrigins.includes(req.get('origin'))) {
            return 50; // 50 uploads per hour from frontend
        }
        return 10; // 10 uploads from other sources
    },
```
Defines an upload-specific rate limiting middleware with different limits based on request origin.

```javascript
export const passwordResetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // maximum 10 reset attempts per IP every 15 minutes
```
Defines a rate limiting middleware specifically for password reset requests.

```javascript
skipSuccessfulRequests: true
```
Configures to not count successful requests in the password reset rate limit.

```javascript
export const combinedAuthLimiter = (req, res, next) => {
    spamProtection(req, res, (err) => {
        if (err) return next(err);
        authLimiter(req, res, next);
    });
};
```
Defines a combined middleware that first applies spam protection and then normal rate limiting for authentication.

### 4. `requireBothGoogleAuths.js`

#### General Description
This file implements middlewares to verify that a user has completed both Google OAuth authentication and Google Drive authorization before allowing access to certain functionalities.

#### Line-by-Line Explanation

```javascript
import { prisma } from '../../config/database.js';
```
Imports the Prisma instance to interact with the database.

```javascript
export const requireBothGoogleAuths = async (req, res, next) => {
```
Exports a middleware that requires both Google authentications.

```javascript
try {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(401).json({ error: 'No autenticado' });
    }
```
Attempts to get the authenticated user's ID and verifies it exists; if not, returns an authentication error (HTTP 401).

```javascript
const usuario = await prisma.usuarioInfo.findUnique({
    where: { id: userId },
    select: {
        googleAuthCompleted: true,
        googleDriveLinked: true,
        email: true
    }
});
```
Queries the database to get only the necessary fields from the user's information.

```javascript
if (!usuario) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
}
```
Verifies that the user exists in the database; if not, returns a "not found" error (HTTP 404).

```javascript
if (!usuario.googleAuthCompleted) {
    return res.status(403).json({
        error: 'Autenticación Google OAuth incompleta',
        code: 'GOOGLE_AUTH_REQUIRED',
        message: 'Debes completar la autenticación con Google OAuth',
        action: 'Inicia sesión nuevamente con Google'
    });
}
```
Verifies if Google OAuth authentication is complete; if not, returns an error with instructions (HTTP 403).

```javascript
if (!usuario.googleDriveLinked) {
    try {
        const { drive } = await GoogleDriveService.getAuthorizedDriveForUser(req, userId);
        await drive.about.get({ fields: 'user' });
```
If Google Drive linking is not marked as complete, attempts to verify if the Drive tokens are valid in real-time.

```javascript
await prisma.usuarioInfo.update({
    where: { id: userId },
    data: { googleDriveLinked: true }
});
```
If the tokens are valid, updates the linking status in the database.

```javascript
} catch {
    return res.status(403).json({
        error: 'Autorización Google Drive requerida',
        code: 'GOOGLE_DRIVE_AUTH_REQUIRED',
        message: 'Debes autorizar el acceso a Google Drive para continuar',
        action: 'Visita /api/auth/google/drive/url para autorizar Google Drive'
    });
}
```
If the tokens are not valid, returns an error indicating that Google Drive authorization is required (HTTP 403).

```javascript
next();
```
If both authentications are complete, continues with the next middleware.

```javascript
} catch (error) {
    console.error('Error en requireBothGoogleAuths:', error);
    res.status(500).json({
        error: 'Error verificando autenticaciones de Google',
        details: error.message
    });
}
```
In case of an error during middleware execution, logs the error and returns an internal server error (HTTP 500).

```javascript
export const requireGoogleAuth = async (req, res, next) => {
```
Exports a less strict middleware that only requires Google OAuth authentication.

```javascript
try {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(401).json({ error: 'No autenticado' });
    }
```
Verifies that there is an authenticated user.

```javascript
const usuario = await prisma.usuarioInfo.findUnique({
    where: { id: userId },
    select: { googleAuthCompleted: true }
});
```
Queries only the Google OAuth completion information.

```javascript
if (!usuario?.googleAuthCompleted) {
    return res.status(403).json({
        error: 'Autenticación Google OAuth requerida',
        code: 'GOOGLE_AUTH_REQUIRED',
        action: 'Inicia sesión con Google'
    });
}
```
Verifies if Google OAuth authentication is complete; if not, returns an error (HTTP 403).

```javascript
next();
```
If OAuth authentication is complete, continues with the next middleware.

```javascript
} catch (error) {
    console.error('Error en requireGoogleAuth:', error);
    res.status(500).json({ error: 'Error verificando autenticación Google' });
}
```
In case of an error, logs and returns an internal server error (HTTP 500).

### 5. `validateGoogleDriveTokens.js`

#### General Description
This file implements a middleware that verifies in real-time if a user's Google Drive tokens are valid before allowing access to Google Drive functionalities.

#### Line-by-Line Explanation

```javascript
import { GoogleDriveService } from '../services/googleDriveService.js';
import { prisma } from '../../config/database.js';
```
Imports the Google Drive services and the Prisma instance.

```javascript
export const validateGoogleDriveTokens = async (req, res, next) => {
```
Exports a middleware to validate Google Drive tokens in real-time.

```javascript
try {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(401).json({ error: 'No autenticado' });
    }
```
Verifies that there is an authenticated user.

```javascript
const refresh = await prisma.token.findFirst({
    where: { usuarioId: userId, type: 'google_refresh', revoked: false },
    orderBy: { createdAt: 'desc' }
});
```
Queries the database to check if a valid Google refresh token exists.

```javascript
if (!refresh) {
    await prisma.usuarioInfo.update({
        where: { id: userId },
        data: { googleDriveLinked: false }
    }).catch(() => { });
```
If no valid tokens exist, updates the linking status to false in the database.

```javascript
return res.status(403).json({
    error: 'Google Drive no vinculado',
    code: 'GOOGLE_DRIVE_NOT_LINKED',
    message: 'Debes autorizar el acceso a Google Drive',
    action: 'Visita /api/auth/google/drive/url para autorizar'
});
```
Returns an error indicating that Google Drive is not linked (HTTP 403).

```javascript
try {
    const { drive } = await GoogleDriveService.getAuthorizedDriveForUser(req, userId);
    await drive.about.get({ fields: 'user' });
```
Attempts to create an authorized Google Drive service instance and make a minimal call to verify token validity.

```javascript
console.log('✅ Tokens de Google Drive válidos para usuario:', userId);
next();
```
If tokens are valid, logs success and continues with the next middleware.

```javascript
} catch (tokenError) {
    console.log('❌ Tokens de Google Drive inválidos:', tokenError.message);
```
If an error occurs while verifying tokens, logs the failure.

```javascript
await prisma.token.updateMany({
    where: { usuarioId: userId, type: { in: ['google_access', 'google_refresh'] } },
    data: { revoked: true }
});
```
Marks all Google-related tokens as revoked in the database.

```javascript
await prisma.usuarioInfo.update({
    where: { id: userId },
    data: { googleDriveLinked: false }
});
```
Updates the Google Drive linking status to false for the user.

```javascript
return res.status(403).json({
    error: 'Permisos de Google Drive revocados',
    code: 'GOOGLE_DRIVE_REVOKED',
    message: 'Los permisos de Google Drive han sido revocados desde tu cuenta de Google',
    details: 'Debes volver a autorizar el acceso a Google Drive',
    action: 'Visita /api/auth/google/drive/url para re-autorizar'
});
```
Returns an error indicating that permissions have been revoked and provides instructions (HTTP 403).

```javascript
} catch (error) {
    console.error('Error validando tokens de Google Drive:', error);
    res.status(500).json({
        error: 'Error verificando permisos de Google Drive',
        details: error.message
    });
}
```
In case of a general error during validation, logs the error and returns an internal server error (HTTP 500).

### 6. `validation.js`

#### General Description
This file implements validation middlewares using the `express-validator` library to verify the validity of data in HTTP requests before processing them.

#### Line-by-Line Explanation

```javascript
import { body, validationResult } from 'express-validator';
```
Imports the necessary functions from `express-validator` to validate request body fields.

```javascript
export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Datos de entrada inválidos',
            details: errors.array()
        });
    }
    next();
};
```
Exports a function to handle validation errors. If there are errors, returns an error (HTTP 400) with details; if not, continues with the next middleware.

```javascript
export const validateGoogleAuth = [
    body('token')
        .notEmpty()
        .withMessage('Token de Google es requerido'),
    handleValidationErrors
];
```
Exports an array of middlewares that validates that a `token` field is not empty with a specific message.

```javascript
export const validatePerfilUpdate = [
    body('primerNombre')
        .optional()
        .isLength({ min: 2, max: 30 })
        .withMessage('Primer nombre debe tener entre 2 y 30 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/)
        .withMessage('Primer nombre solo puede contener letras y espacios')
        .trim(),
```
Defines validations for the `primerNombre` field that verifies:
- Is optional
- Has between 2 and 30 characters
- Contains only letters (including accented characters) and spaces
- Removes unnecessary leading and trailing spaces

```javascript
body('segundoNombre')
    .optional()
    .isLength({ min: 2, max: 30 })
    .withMessage('Segundo nombre debe tener entre 2 y 30 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/)
    .withMessage('Segundo nombre solo puede contener letras y espacios')
    .trim(),
```
Defines similar validations for the `segundoNombre` field.

```javascript
body('primerApellido')
    .optional()
    .isLength({ min: 2, max: 30 })
    .withMessage('Primer apellido debe tener entre 2 y 30 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/)
    .withMessage('Primer apellido solo puede contener letras y espacios')
    .trim(),
```
Defines similar validations for the `primerApellido` field.

```javascript
body('segundoApellido')
    .optional()
    .isLength({ min: 2, max: 30 })
    .withMessage('Segundo apellido debe tener entre 2 y 30 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/)
    .withMessage('Segundo apellido solo puede contener letras y espacios')
    .trim(),
```
Defines similar validations for the `segundoApellido` field.

```javascript
body('tipoDocumento')
    .optional()
    .isIn(['CC', 'TI', 'CE', 'PP', 'PEP'])
    .withMessage('Tipo de documento debe ser: CC, TI, CE, PP o PEP'),
```
Defines validation for `tipoDocumento` verifying it's one of the allowed values.

```javascript
body('numeroDocumento')
    .optional()
    .isLength({ min: 6, max: 15 })
    .withMessage('Número de documento debe tener entre 6 y 15 caracteres')
    .matches(/^[0-9]+$/)
    .withMessage('Número de documento solo puede contener números')
    .trim(),
```
Defines validations for `numeroDocumento` that verify:
- Has between 6 and 15 characters
- Contains only numbers
- Removes unnecessary leading and trailing spaces

```javascript
handleValidationErrors
```
Adds the error handler to the validation array.

```javascript
export const validateCurriculumUpdate = [
    body('primerNombre')
        .optional({ checkFalsy: true })
        .isLength({ max: 30 })
        .withMessage('Primer nombre no puede superar los 30 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/)
        .withMessage('Primer nombre solo puede contener letras y espacios')
        .trim(),
```
Defines validations for the `primerNombre` field in curriculum updates, allowing empty strings as falsy values.

```javascript
body('segundoNombre')
    .optional({ checkFalsy: true })
    .isLength({ max: 30 })
    .withMessage('Segundo nombre no puede superar los 30 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/)
    .withMessage('Segundo nombre solo puede contener letras y espacios')
    .trim(),
```
Defines similar validations for `segundoNombre` in curriculum updates.

```javascript
body('primerApellido')
    .optional({ checkFalsy: true })
    .isLength({ max: 30 })
    .withMessage('Primer apellido no puede superar los 30 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/)
    .withMessage('Primer apellido solo puede contener letras y espacios')
    .trim(),
```
Defines similar validations for `primerApellido` in curriculum updates.

```javascript
body('segundoApellido')
    .optional({ checkFalsy: true })
    .isLength({ max: 30 })
    .withMessage('Segundo apellido no puede superar los 30 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/)
    .withMessage('Segundo apellido solo puede contener letras y espacios')
    .trim(),
```
Defines similar validations for `segundoApellido` in curriculum updates.

```javascript
body('tipoDocumento')
    .optional({ checkFalsy: true })
    .isIn(['CC', 'TI', 'CE', 'PP', 'PEP'])
    .withMessage('Tipo de documento debe ser: CC, TI, CE, PP o PEP'),
```
Defines optional validation for `tipoDocumento` in curriculum updates.

```javascript
body('numeroDocumento')
    .optional({ checkFalsy: true })
    .isLength({ max: 15 })
    .withMessage('Número de documento no puede superar los 15 caracteres')
    .matches(/^[0-9]*$/)
    .withMessage('Número de documento solo puede contener números')
    .trim(),
```
Defines optional validation for `numeroDocumento` in curriculum updates.

```javascript
body('fullName')
    .optional({ checkFalsy: true })
    .isLength({ max: 80 })
    .withMessage('Nombre completo no puede superar los 80 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/)
    .withMessage('Nombre completo solo puede contener letras y espacios')
    .trim(),
```
Defines validations for the `fullName` field in curriculum updates.

```javascript
body('phone')
    .optional({ checkFalsy: true })
    .custom((value) => {
        if (value && value.length > 0) {
            if (!/^[0-9]{10}$/.test(value)) {
                throw new Error('Número de teléfono debe tener exactamente 10 dígitos');
            }
        }
        return true;
    }),
```
Defines a custom validation for `phone` that verifies it has exactly 10 digits if provided.

```javascript
body('correoElectronico')
    .optional({ checkFalsy: true })
    .custom((value) => {
        if (value && value.length > 0) {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                throw new Error('Correo electrónico debe tener un formato válido');
            }
            if (value.length > 100) {
                throw new Error('Correo electrónico no puede superar los 100 caracteres');
            }
        }
        return true;
    }),
```
Defines a custom validation for `correoElectronico` (email) that verifies format and length.

```javascript
body('portfolio')
    .optional({ checkFalsy: true })
    .custom((value) => {
        if (value && value.length > 0) {
            if (!/^https?:\/\/.+/.test(value)) {
                throw new Error('Portfolio debe ser una URL válida (http:// o https://)');
            }
            if (value.length > 200) {
                throw new Error('URL del portfolio no puede superar los 200 caracteres');
            }
        }
        return true;
    }),
```
Defines a custom validation for `portfolio` that verifies it's a valid URL and doesn't exceed the maximum length.

```javascript
body('professionalProfile')
    .optional({ checkFalsy: true })
    .isLength({ max: 2000 })
    .withMessage('Perfil profesional no puede superar los 2000 caracteres')
    .trim(),
```
Defines validations for `professionalProfile` with a maximum length of 2000 characters.

```javascript
body('technicalSkills')
    .optional({ checkFalsy: true })
    .isLength({ max: 2000 })
    .withMessage('Habilidades técnicas no pueden superar los 2000 caracteres')
    .trim(),
```
Defines validations for `technicalSkills` with a maximum length of 2000 characters.

```javascript
body('softSkills')
    .optional({ checkFalsy: true })
    .isLength({ max: 2000 })
    .withMessage('Habilidades blandas no pueden superar los 2000 caracteres')
    .trim(),
```
Defines validations for `softSkills` with a maximum length of 2000 characters.

```javascript
body('experiences')
    .optional({ checkFalsy: true })
    .isLength({ max: 2000 })
    .withMessage('Experiencias no pueden superar los 2000 caracteres')
    .trim(),
```
Defines validations for `experiences` with a maximum length of 2000 characters.

```javascript
handleValidationErrors
```
Adds the error handler to the validation array.

## Conclusion

The middlewares in this folder provide essential security, authentication, and validation functionalities that are critical for the application's correct operation. Each file is specifically designed to handle different aspects of the HTTP request flow, implementing access controls and protection against abuse. These middlewares ensure that only properly authenticated and authorized users can access specific features of the application, while also protecting against common security threats such as brute force attacks and spam.