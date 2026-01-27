import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { emailService } from '../src/services/emailService.js';
import cookieParser from 'cookie-parser';
import { router } from './routes/router.js';
import { corsOptions, handleOptionsRequest } from '../config/cors.js';
import connectDB from '../config/database.js';
import logger from '../config/logger.js';
import { generalLimiter } from './middleware/rateLimitMiddleware.js';

export default async function startServer() {
  const app = express();
  const port = process.env.PORT || 5000;

  console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'production'}`);
  console.log(`📄 Variables cargadas desde entorno del sistema`);

  // 👉 Fix para permitir popups y mensajes de Google (One Tap / Drive OAuth)
  app.use((req, res, next) => {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    res.setHeader("Cross-Origin-Embedder-Policy", "unsafe-none");
    next();
  });


  // Trust proxy (Render / reverse proxies)
  app.set('trust proxy', 1);

  // Conectar a la base de datos
  await connectDB();
  console.log('🗄️  Base de datos lista y validada');

  // Rate Limiting (antes de otros middlewares)
  app.use(generalLimiter);
  console.log('🛡️  Rate limiting general aplicado');

  // OPTIONS handler manual (DEBE SER EL PRIMERO)
  app.use(handleOptionsRequest);
  
  // Middlewares base
  app.use(cors(corsOptions));
  console.log('🔓 CORS configurado');

  app.use(cookieParser());
  console.log('🍪 Cookie parser habilitado');

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  console.log('📦 Parsers JSON/URL-Encoded configurados');

  // Logger HTTP con morgan y logger personalizado
  app.use(morgan('combined', {
    stream: { write: (message) => logger.info(message.trim()) }
  }));
  console.log('📝 Logger HTTP habilitado');

  // Middleware para obtener IP real
  app.use((req, res, next) => {
    req.realIP = req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.ip;
    next();
  });
  console.log('📡 Middleware de IP real listo');

  const smtpOk = await emailService.verifyConnection();
  if (smtpOk) {
    console.log("✅ SMTP listo");
  } else {
    console.warn("⚠️ SMTP NO disponible — los correos NO se enviarán");
  }
  console.log({
    EMAIL_HOST: process.env.EMAIL_HOST,
    EMAIL_PORT: process.env.EMAIL_PORT,
    EMAIL_USER: process.env.EMAIL_USER
  });


  // Rutas de la API
  app.use('/api', router);

  // Ruta por defecto
  app.get('/', (req, res) => {
    res.json({
      message: 'Bolsa de Empleo API',
      version: '3.0.0',
      health: '/api/health'
    });
  });
  console.log('🧭 Rutas y documentación cargadas');

  // Middleware de manejo de errores
  app.use((err, req, res, next) => {
    console.error('Error no manejado:', err);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: process.env.NODE_ENV === 'development' ? err.message : 'Algo salió mal'
    });
  });

  // Middleware para rutas no encontradas
  app.use('*', (req, res) => {
    res.status(404).json({
      error: 'Ruta no encontrada',
      message: `La ruta ${req.originalUrl} no existe`
    });
  });

  // Manejo de errores no capturados
  process.on('uncaughtException', (err) => {
    console.error('Excepción no capturada:', err);
    process.exit(1);
  });

  process.on('unhandledRejection', (err) => {
    console.error('Promesa rechazada no manejada:', err);
    process.exit(1);
  });

  // Iniciar servidor
  app.listen(port, () => {
    console.log(`✅ Servidor corriendo en puerto ${port}`);
    console.log('🚀 Configuraciones aplicadas y servidor listo');
  });
}