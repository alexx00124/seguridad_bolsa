/**
    Este archivo implementa middlewares de validación utilizando la biblioteca express-validator para verificar la validez de datos en solicitudes HTTP antes de procesarlas.
 */

import { body, validationResult } from 'express-validator'; // Importa las funciones necesarias de express-validator para validar campos del cuerpo de la solicitud.

// Exporta una función para manejar errores de validación. Si hay errores, devuelve un error (HTTP 400) con detalles; si no, continúa con el siguiente middleware.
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

// Exporta un array de middlewares que valida que un campo token no esté vacío con un mensaje específico.
export const validateGoogleAuth = [
    body('token')
        .notEmpty()
        .withMessage('Token de Google es requerido'),
    handleValidationErrors
];

// Define validaciones para los campos de entrada
export const validatePerfilUpdate = [
    body('primerNombre')
        .optional()
        .isLength({ min: 2, max: 30 })
        .withMessage('Primer nombre debe tener entre 2 y 30 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/)
        .withMessage('Primer nombre solo puede contener letras y espacios')
        .trim(),
    body('segundoNombre')
        .optional()
        .isLength({ min: 2, max: 30 })
        .withMessage('Segundo nombre debe tener entre 2 y 30 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/)
        .withMessage('Segundo nombre solo puede contener letras y espacios')
        .trim(),
    body('primerApellido')
        .optional()
        .isLength({ min: 2, max: 30 })
        .withMessage('Primer apellido debe tener entre 2 y 30 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/)
        .withMessage('Primer apellido solo puede contener letras y espacios')
        .trim(),
    body('segundoApellido')
        .optional()
        .isLength({ min: 2, max: 30 })
        .withMessage('Segundo apellido debe tener entre 2 y 30 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/)
        .withMessage('Segundo apellido solo puede contener letras y espacios')
        .trim(),
    body('tipoDocumento')
        .optional()
        .isIn(['CC', 'TI', 'CE', 'PP', 'PEP'])
        .withMessage('Tipo de documento debe ser: CC, TI, CE, PP o PEP'),
    body('numeroDocumento')
        .optional()
        .isLength({ min: 6, max: 15 })
        .withMessage('Número de documento debe tener entre 6 y 15 caracteres')
        .matches(/^[0-9]+$/)
        .withMessage('Número de documento solo puede contener números')
        .trim(),
    handleValidationErrors
];

// Define validaciones para las entradas de curriculum
export const validateCurriculumUpdate = [
    body('primerNombre')
        .optional({ checkFalsy: true })
        .isLength({ max: 30 })
        .withMessage('Primer nombre no puede superar los 30 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/)
        .withMessage('Primer nombre solo puede contener letras y espacios')
        .trim(),
    body('segundoNombre')
        .optional({ checkFalsy: true })
        .isLength({ max: 30 })
        .withMessage('Segundo nombre no puede superar los 30 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/)
        .withMessage('Segundo nombre solo puede contener letras y espacios')
        .trim(),
    body('primerApellido')
        .optional({ checkFalsy: true })
        .isLength({ max: 30 })
        .withMessage('Primer apellido no puede superar los 30 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/)
        .withMessage('Primer apellido solo puede contener letras y espacios')
        .trim(),
    body('segundoApellido')
        .optional({ checkFalsy: true })
        .isLength({ max: 30 })
        .withMessage('Segundo apellido no puede superar los 30 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/)
        .withMessage('Segundo apellido solo puede contener letras y espacios')
        .trim(),
    body('tipoDocumento')
        .optional({ checkFalsy: true })
        .isIn(['CC', 'TI', 'CE', 'PP', 'PEP'])
        .withMessage('Tipo de documento debe ser: CC, TI, CE, PP o PEP'),
    body('numeroDocumento')
        .optional({ checkFalsy: true })
        .isLength({ max: 15 })
        .withMessage('Número de documento no puede superar los 15 caracteres')
        .matches(/^[0-9]*$/)
        .withMessage('Número de documento solo puede contener números')
        .trim(),
    body('fullName')
        .optional({ checkFalsy: true })
        .isLength({ max: 80 })
        .withMessage('Nombre completo no puede superar los 80 caracteres')
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/)
        .withMessage('Nombre completo solo puede contener letras y espacios')
        .trim(),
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
    body('professionalProfile')
        .optional({ checkFalsy: true })
        .isLength({ max: 2000 })
        .withMessage('Perfil profesional no puede superar los 2000 caracteres')
        .trim(),
    body('technicalSkills')
        .optional({ checkFalsy: true })
        .isLength({ max: 2000 })
        .withMessage('Habilidades técnicas no pueden superar los 2000 caracteres')
        .trim(),
    body('softSkills')
        .optional({ checkFalsy: true })
        .isLength({ max: 2000 })
        .withMessage('Habilidades blandas no pueden superar los 2000 caracteres')
        .trim(),
    body('experiences')
        .optional({ checkFalsy: true })
        .isLength({ max: 2000 })
        .withMessage('Experiencias no pueden superar los 2000 caracteres')
        .trim(),
    body('educations')
        .optional({ checkFalsy: true })
        .isLength({ max: 2000 })
        .withMessage('Educación no puede superar los 2000 caracteres')
        .trim(),
    body('projects')
        .optional({ checkFalsy: true })
        .isLength({ max: 2000 })
        .withMessage('Proyectos no pueden superar los 2000 caracteres')
        .trim(),
    handleValidationErrors
];

// Define validaciones para las entradas de validacion de contraseña
export const validatePasswordSetup = [
    body('password')
        .isLength({ min: 8 })
        .withMessage('La contraseña debe tener al menos 8 caracteres')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('La contraseña debe contener al menos una mayúscula, una minúscula y un número'),
    body('confirmPassword')
        .notEmpty()
        .withMessage('Confirmación de contraseña es requerida'),
    handleValidationErrors
];

// Define validaciones para las entradas de olvido de contraseña
export const validateForgotPassword = [
    body('email')
        .isEmail()
        .withMessage('Email inválido')
        .normalizeEmail(),
    handleValidationErrors
];

// Define validaciones para las entradas de reseteo de contraseña
export const validateResetPassword = [
    body('token')
        .notEmpty()
        .withMessage('Token es requerido'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('La contraseña debe tener al menos 8 caracteres')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('La contraseña debe contener al menos: una mayúscula (A-Z), una minúscula (a-z) y un número (0-9)'),
    body('confirmPassword')
        .notEmpty()
        .withMessage('Confirmación de contraseña es requerida')
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Las contraseñas no coinciden');
            }
            return true;
        }),
    handleValidationErrors
];

// Agregar al final del archivo
export const validateTraditionalLogin = [
    body('email')
        .isEmail()
        .withMessage('Email inválido'),
    body('password')
        .notEmpty()
        .withMessage('Contraseña es requerida'),
    handleValidationErrors
];