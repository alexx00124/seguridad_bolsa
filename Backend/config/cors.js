import dotenv from "dotenv";
dotenv.config();

const corsOptions = {
    origin: (origin, callback) => {
        const allowedOrigins = process.env.FRONTEND_URLS.split(",");

        console.log("🟢 Origin recibido:", origin);

        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
            console.error("❌ Bloqueado por CORS:", origin);
            callback(new Error("No permitido por CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 200,
};

// Middleware para manejar manualmente OPTIONS
const handleOptionsRequest = (req, res, next) => {
    if (req.method === "OPTIONS") {
        res.header("Access-Control-Allow-Origin", process.env.FRONTEND_URLS.split(",")[0]);
        res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
        res.header("Access-Control-Allow-Credentials", "true");
        return res.sendStatus(200);
    }
    next();
};

export { corsOptions, handleOptionsRequest };
