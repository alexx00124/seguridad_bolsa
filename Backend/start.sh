#!/bin/bash
set -e

echo "🔧 Configurando entorno de producción..."
export NODE_ENV=production

echo "🔄 Generando cliente Prisma..."
npx prisma generate

echo "🗄️ Sincronizando base de datos..."
npx prisma db push

echo "👥 Inicializando roles (solo si no existen)..."
node scripts/initRoles.js

echo "🚀 Iniciando servidor..."
node server.js