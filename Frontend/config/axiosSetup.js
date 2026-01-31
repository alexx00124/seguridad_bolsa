import axios from "axios";

// URLs para desarrollo (desde .env)
const DEV_URL = import.meta.env.VITE_API_BASE_URL_DEV;

// En producción, usar URL definida en .env
const PROD_URL = import.meta.env.VITE_API_BASE_URL || "/api";

// false = localhost, true = production
const isProd = import.meta.env.PROD || import.meta.env.MODE === "production";

// Configurar la URL base de axios
const BASE_URL = isProd ? PROD_URL : DEV_URL;
axios.defaults.baseURL = BASE_URL;

// Exportar la configuración para que otros archivos puedan usarla
export { BASE_URL, isProd };
export default axios;
