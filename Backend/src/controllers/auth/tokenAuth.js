import { TokenService } from '../../services/tokenService.js';     

export const logout = async (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');    // Extrae el token del encabezado de autorización, eliminando el prefijo "Bearer "
        
        if (token) {    // Si hay un token en la solicitud, lo añade a la lista negra para invalidarlo.
            await TokenService.blacklistToken(token);
        }
        
        res.clearCookie('authToken');
        res.clearCookie('refreshToken');
        
        res.json({ 
            success: true, 
            message: 'Logout exitoso' 
        });
    } catch (error) {
        console.error('Error en logout:', error);
        res.status(500).json({ 
            error: 'Error interno del servidor',
            message: error.message 
        });
    }
};