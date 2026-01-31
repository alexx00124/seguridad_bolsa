import express from 'express';
import { authenticateToken, requireRole, optionalAuth } from '../middleware/auth.js';
import { verifyRecaptcha } from '../middleware/recaptchaMiddleware.js';
import {
  validateGoogleAuth,
  validatePerfilUpdate,
  validateCurriculumUpdate,
  validatePasswordSetup,
  validateForgotPassword,
  validateResetPassword,
  validateTraditionalLogin,
} from '../middleware/validation.js';
import {
  authLimiter,
  apiLimiter,
  passwordResetLimiter,
  uploadLimiter,
} from '../middleware/rateLimitMiddleware.js';
import { requireBothGoogleAuths, requireGoogleAuth } from '../middleware/requireBothGoogleAuths.js';

import {
  googleAuth,
  logout,
  getMe,
  setupPassword,
  forgotPassword,
  resetPassword,
  login,
  register,
} from '../controllers/auth/index.js';

import { getUsers, getUserById, updateUserRole } from '../controllers/userController.js';
import { getPerfil, updatePerfil, deletePerfil } from '../controllers/perfilController.js';
import {
  getCurriculum,
  createOrUpdateCurriculum,
  deleteCurriculum,
  getPublicCurricula,
} from '../controllers/curriculumController.js';
import { getRoles, createRole } from '../controllers/roleController.js';
import {
  getGoogleDriveAuthUrl,
  handleGoogleDriveCallback,
} from '../controllers/auth/googleDriveController.js';
import {
  uploadProfileImage,
  getProfileImage,
  deleteProfileImage,
  uploadCurriculumFile,
  getCurriculumFile,
  deleteCurriculumFile,
} from '../controllers/uploadController.js';
import iaRoutes from '../modules/ia/index.js';
import clientRoutes from '../modules/jobs/client/clientRoutes.js';
import scrapingRoutes from '../modules/jobs/ws/websocket/scrapingRoutes.js';
import syncRoutes from '../modules/jobs/ws/sync/syncRoutes.js';
import { getDocumentTypes } from '../controllers/documentTypeController.js';
import { getCountries } from '../controllers/countryController.js';
import { getCities } from '../controllers/cityController.js';

const router = express.Router();
//Pruebas


// ==================== RUTAS DE AUTENTICACIÓN ====================
router.post('/auth/google', authLimiter, validateGoogleAuth, googleAuth);
router.post(
  '/auth/login',
  authLimiter,
  verifyRecaptcha('login', 0.3),
  validateTraditionalLogin,
  login
);
router.post(
  '/auth/register',
  authLimiter,
  verifyRecaptcha('register', 0.3),
  validateTraditionalLogin,
  register
); //http://localhost:5000/api/auth/register
router.post('/auth/logout', authLimiter, authenticateToken, logout);
router.get('/auth/me', apiLimiter, authenticateToken, getMe);
router.get('/auth/Get/DocumentTypes', apiLimiter, authLimiter, getDocumentTypes); //http://localhost:5000/api/auth/Get/DocumentTypes
router.get('/auth/Get/Countries', apiLimiter, authLimiter, getCountries); //http://localhost:5000/api/auth/Get/Countries
router.get('/auth/Get/Cities', apiLimiter, authLimiter, getCities); //http://localhost:5000/api/auth/Get/Cities

// Google Drive OAuth (para subir a Drive del usuario)
router.get('/auth/google/drive/url', apiLimiter, authenticateToken, getGoogleDriveAuthUrl);
router.get('/auth/google/drive/callback', authenticateToken, handleGoogleDriveCallback);

// Rutas de contraseña
router.post(
  '/auth/setup-password',
  authLimiter,
  authenticateToken,
  validatePasswordSetup,
  setupPassword
);
router.post(
  '/auth/forgot-password',
  authLimiter,
  verifyRecaptcha('forgot_password', 0.3),
  validateForgotPassword,
  forgotPassword
);
router.post('/auth/reset-password', passwordResetLimiter, validateResetPassword, resetPassword);

// ==================== RUTAS DE USUARIOS ====================
router.get('/users', apiLimiter, authenticateToken, requireRole(['admin']), getUsers);
router.get('/users/:id', apiLimiter, authenticateToken, requireRole(['admin']), getUserById);
router.put(
  '/users/:id/role',
  authLimiter,
  authenticateToken,
  requireRole(['admin']),
  updateUserRole
);

// ==================== RUTAS DE PERFIL ====================
router.get('/perfil', apiLimiter, authenticateToken, requireGoogleAuth, getPerfil);
router.put(
  '/perfil',
  authLimiter,
  authenticateToken,
  requireGoogleAuth,
  validatePerfilUpdate,
  updatePerfil
);
router.delete('/perfil', authLimiter, authenticateToken, requireGoogleAuth, deletePerfil);

// ==================== RUTAS DE CURRICULUM ====================
router.get('/curriculum', apiLimiter, authenticateToken, requireGoogleAuth, getCurriculum);
router.post(
  '/curriculum',
  authLimiter,
  authenticateToken,
  requireGoogleAuth,
  validateCurriculumUpdate,
  createOrUpdateCurriculum
);
router.delete('/curriculum', authLimiter, authenticateToken, requireGoogleAuth, deleteCurriculum);
router.get('/curriculum/public', apiLimiter, optionalAuth, getPublicCurricula);

// ==================== RUTAS DE UPLOADS (Google Drive) ====================
// Perfil - imagen (requiere ambas autenticaciones Google)
router.post(
  '/uploads/profile-image',
  uploadLimiter,
  authenticateToken,
  requireBothGoogleAuths,
  uploadProfileImage
);
router.get(
  '/uploads/profile-image/:userId',
  apiLimiter,
  authenticateToken,
  requireBothGoogleAuths,
  getProfileImage
);
router.delete(
  '/uploads/profile-image',
  authenticateToken,
  requireBothGoogleAuths,
  deleteProfileImage
);

// Curriculum - PDF (requiere ambas autenticaciones Google)
router.post(
  '/uploads/curriculum',
  uploadLimiter,
  authenticateToken,
  requireBothGoogleAuths,
  uploadCurriculumFile
);
router.get(
  '/uploads/curriculum',
  apiLimiter,
  authenticateToken,
  requireBothGoogleAuths,
  getCurriculumFile
);
router.delete(
  '/uploads/curriculum',
  authenticateToken,
  requireBothGoogleAuths,
  deleteCurriculumFile
);

// ==================== RUTAS DE ROLES ====================
router.get('/roles', apiLimiter, authenticateToken, getRoles);
router.post('/roles', authLimiter, authenticateToken, requireRole(['admin']), createRole);

// ==================== RUTAS DE IA ====================
router.use('/ia', iaRoutes);

// ==================== RUTAS DE TRABAJOS (JOBS) ====================
router.use('/jobs', apiLimiter, clientRoutes);

// ==================== RUTAS DE SCRAPING ====================
router.use('/scraping', apiLimiter, scrapingRoutes);

// ==================== RUTAS DE SINCRONIZACIÓN ====================
router.use('/sync', apiLimiter, syncRoutes);

export { router };
