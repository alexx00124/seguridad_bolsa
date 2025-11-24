// Exportar todas las funciones de autenticación
export { googleAuth } from './googleAuth.js';
export { logout } from './tokenAuth.js';
export { traditionalLogin, setupPassword, forgotPassword, resetPassword } from './passwordAuth.js';
export { getMe } from './userProfile.js';