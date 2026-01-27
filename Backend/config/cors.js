import dotenv from 'dotenv';
dotenv.config();

const allowedOrigins = (process.env.FRONTEND_URLS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

console.log('🟢 CORS allowedOrigins:', allowedOrigins);

export const corsOptions = {
  origin: (origin, callback) => {
    console.log('🟢 Origin recibido:', origin);

    // Permitir solicitudes sin origin (popups, extensiones, OAuth)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.error('❌ Origen no permitido:', origin);
      callback(new Error('No permitido por CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// 🔥 FIX: permitir también OPTIONS sin origin
export const handleOptionsRequest = (req, res, next) => {
  const origin = req.headers.origin;

  // Permitir origen nulo (muy importante para Google OAuth popup)
  if (!origin || allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin || '*');
  }

  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  next();
};
