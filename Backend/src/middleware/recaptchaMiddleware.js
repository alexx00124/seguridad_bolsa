import axios from 'axios';

export const verifyRecaptcha = (action, minScore = 0.5) => {
  return async (req, res, next) => {
    try {
      if (!process.env.RECAPTCHA_SECRET_KEY) {
        if (process.env.NODE_ENV !== 'production') {
          console.warn('reCAPTCHA deshabilitado: falta RECAPTCHA_SECRET_KEY');
          return next();
        }
        return res.status(500).json({
          error: 'reCAPTCHA no configurado',
        });
      }

      const recaptchaToken = req.body?.recaptchaToken;

      if (!recaptchaToken) {
        return res.status(403).json({
          error: 'Token reCAPTCHA requerido',
        });
      }

      const response = await axios.post('https://www.google.com/recaptcha/api/siteverify', null, {
        params: {
          secret: process.env.RECAPTCHA_SECRET_KEY,
          response: recaptchaToken,
        },
      });

      const data = response.data;
      console.log('reCAPTCHA success:', data.success);
      console.log('reCAPTCHA score:', data.score);
      console.log('reCAPTCHA action:', data.action);
      console.log('Expected action:', action);
      console.log('Hostname:', data.hostname);

      if (!data.success) {
        return res.status(403).json({
          error: 'Falló la verificación reCAPTCHA',
        });
      }

      if (data.action !== action) {
        return res.status(403).json({
          error: 'Acción reCAPTCHA inválida',
        });
      }

      if (data.score < minScore) {
        return res.status(403).json({
          error: 'Actividad sospechosa detectada',
        });
      }

      // (opcional) guardar info para logs
      req.recaptcha = {
        score: data.score,
        action: data.action,
      };

      next();
    } catch (error) {
      console.error('Error reCAPTCHA:', error);
      res.status(500).json({
        error: 'Error verificando reCAPTCHA',
      });
    }
  };
};
