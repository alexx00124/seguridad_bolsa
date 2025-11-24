import axios from "axios";

// URLs para desarrollo
const DEV_URL = "http://localhost:5000/api";

// En producción, usar rutas relativas para que pasen por el proxy de Vercel
const PROD_URL = "/api";

// false = localhost, true = production
const isProd = import.meta.env.PROD || false;

// Configurar la URL base de axios
const BASE_URL = isProd ? PROD_URL : DEV_URL;
axios.defaults.baseURL = BASE_URL;

// Exportar la configuración para que otros archivos puedan usarla
export { BASE_URL, isProd };
export default axios;
