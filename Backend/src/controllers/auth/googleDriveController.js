import { GoogleDriveService } from '../../services/googleDriveService.js';
import { prisma } from '../../../config/database.js';
import { google } from 'googleapis'; // Importa la biblioteca para utilizar Api's de Google 

export const getGoogleDriveAuthUrl = async (req, res) => {  // Funcion exportada para obtener la URL de autorizacion  de Google Drive
  try {
    const url = GoogleDriveService.generateAuthUrl(req); // Genera la URL de autorizacion para que el usuario pueda permitir acceso a Google Drive
    res.json({ success: true, authUrl: url });
  } catch (e) { // Respuesta en caso de error
    console.error('Error generando URL de Google Drive:', e);
    res.status(500).json({ error: 'No se pudo generar la URL de autorización' });
  }
};

export const handleGoogleDriveCallback = async (req, res) => {  // Funcion para manejar el callback de autorizacion de Google Drive
  try {
    const { code } = req.query; // Extrae el codigo de Autorizacion de la query 
    if (!code) return res.status(400).json({ error: 'Falta el parámetro code' }); // Verificacion de que exista

    console.log('🔍 Iniciando callback de Google Drive para usuario:', req.user.email);

    // 1. Obtener tokens de Google Drive
    const tokens = await GoogleDriveService.exchangeCodeForTokens(req, code); // Intercambia el codigo de autorizacion por tokens de acceso y actualiza con Google Drive
    console.log('✅ Tokens de Google Drive obtenidos exitosamente');
    
    // 2. Verificar que sea la misma cuenta de Google
    const oauth2Client = GoogleDriveService.getOAuthClient(req);  // Obtiene y configura un cliente OAuth2 con los tokens obtenidos para futuras operaciones.
    oauth2Client.setCredentials(tokens);
    
    // Obtener información del usuario de Google Drive
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });  // Obtiene y configura un cliente OAuth2 con los tokens obtenidos para futuras operaciones.
    const { data: driveUserInfo } = await oauth2.userinfo.get();
    
    console.log('📧 Email autenticado:', req.user.email);
    console.log('📧 Email de Google Drive:', driveUserInfo.email);
    
    // 3. VALIDAR: Comparar emails (case-insensitive)
    if (driveUserInfo.email.toLowerCase() !== req.user.email.toLowerCase()) { //Compara los email de la sesion actual y de Google Drive, ignorando mayusculas/minusculas
      console.log('❌ Cuentas de Google diferentes detectadas');
      return res.status(400).json({ // Manejo de errores en caso de que los email no coincidan
        error: 'Cuenta de Google Drive diferente',
        code: 'GOOGLE_ACCOUNT_MISMATCH',
        message: `Debes autorizar Google Drive con la misma cuenta de Google con la que iniciaste sesión: ${req.user.email}`,
        details: {
          expectedEmail: req.user.email,
          providedEmail: driveUserInfo.email
        },
        action: 'Vuelve a autorizar Google Drive con la cuenta correcta'
      });
    }
    
    console.log('✅ Validación de cuenta exitosa - misma cuenta de Google');
    
    // 4. Continuar con el flujo normal - guardar tokens
    await GoogleDriveService.saveGoogleTokens(  // Guarda los tokens de Google Drive en la base de datos con información del dispositivo.
      req.user.id,
      tokens,
      req.headers['user-agent'],
      req.realIP
    );

    // 5. Marcar al usuario como que ya otorgó permisos de Google Drive
    await prisma.usuarioInfo.update({ //Actualiza el campo googleDriveLinked a true en la tabla de usuario para indicar que tiene Google Drive vinculado.
      where: { id: req.user.id },
      data: { googleDriveLinked: true }
    });

    console.log('✅ Google Drive vinculado exitosamente para:', req.user.email);
    res.json({ 
      success: true, 
      message: 'Cuenta de Google Drive vinculada correctamente',
      email: req.user.email
    });
  } catch (e) {
    console.error('❌ Error manejando callback de Google Drive:', e);
    
    // Manejar errores específicos
    if (e.message.includes('invalid_grant')) {
      return res.status(400).json({ 
        error: 'Código de autorización inválido o expirado',
        message: 'El código de autorización ha expirado. Por favor, vuelve a autorizar Google Drive.',
        action: 'Solicita una nueva URL de autorización'
      });
    }
    
    res.status(500).json({ 
      error: 'No se pudo vincular la cuenta de Google Drive',
      details: e.message
    });
  }
};