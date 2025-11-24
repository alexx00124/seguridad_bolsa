import startServer from './src/index.js';

startServer().catch((err) => {
    console.error('❌ Error iniciando el servidor:', err);
    process.exit(1);
});