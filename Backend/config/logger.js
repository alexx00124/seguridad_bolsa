import chalk from "chalk";
import dayjs from "dayjs";

// Función para aplicar color al método HTTP
const colorizeMethod = (method) => {
    switch (method) {
        case 'GET':
            return chalk.green(method);  // Color verde para GET
        case 'POST':
            return chalk.blue(method);  // Color azul para POST
        case 'PUT':
            return chalk.yellow(method);  // Color amarillo para PUT
        case 'DELETE':
            return chalk.red(method);  // Color rojo para DELETE
        default:
            return chalk.white(method);  // Blanco por defecto
    }
};

// Función para aplicar color al estado HTTP
const colorizeStatus = (status) => {
    if (status >= 200 && status < 300) {
        return chalk.green(status);  // Color verde para éxito
    } else if (status >= 300 && status < 400) {
        return chalk.blue(status);  // Color azul para redirecciones
    } else if (status >= 400 && status < 500) {
        return chalk.yellow(status);  // Color amarillo para errores de cliente
    } else {
        return chalk.red(status);  // Color rojo para errores de servidor
    }
};

// Función para crear los logs con formato y colores
const logger = {
    info: (message) => {
        const date = dayjs().format("YYYY-MM-DD HH:mm:ss");
        console.log(`${chalk.cyan(`[${date}]`)} ${chalk.blue('INFO:')} ${message}`);
    },
    error: (message) => {
        const date = dayjs().format("YYYY-MM-DD HH:mm:ss");
        console.error(`${chalk.cyan(`[${date}]`)} ${chalk.red('ERROR:')} ${message}`);
    },
    warn: (message) => {
        const date = dayjs().format("YYYY-MM-DD HH:mm:ss");
        console.warn(`${chalk.cyan(`[${date}]`)} ${chalk.yellow('WARN:')} ${message}`);
    },
    debug: (message) => {
        const date = dayjs().format("YYYY-MM-DD HH:mm:ss");
        console.log(`${chalk.cyan(`[${date}]`)} ${chalk.gray('DEBUG:')} ${message}`);
    },

    // Función personalizada para formatear las peticiones HTTP con colores
    morganFormat: (tokens, req, res) => {
        return [
            chalk.cyan(tokens['date'](req, res)), // Fecha en color cyan
            colorizeMethod(tokens['method'](req, res)), // Método HTTP con colores
            chalk.magenta(tokens['url'](req, res)), // URL en color magenta
            colorizeStatus(tokens['status'](req, res)), // Estado HTTP con colores
            chalk.gray(tokens['response-time'](req, res) + ' ms') // Tiempo de respuesta en gris
        ].join(' '); // Unir todos los elementos con espacio
    }
};

export default logger;
