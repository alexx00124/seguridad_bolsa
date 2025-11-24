FROM debian:bullseye-slim

# 🛠️ Instala Node.js 20 + OpenSSL v1.1
RUN apt-get update && \
    apt-get install -y curl gnupg openssl libssl1.1 && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs

# Define la carpeta de trabajo
WORKDIR /app

# 📦 Instala dependencias de producción
COPY package*.json ./
RUN npm install --omit=dev

# 📁 Copia archivos fuente y entorno
COPY . .
COPY prisma ./prisma
COPY prisma/dev.db ./prisma/dev.db

# 🔄 Genera Prisma Client
RUN npx prisma generate

# Abre el puerto del servidor
EXPOSE 8080

# 🚀 Inicia el servidor directamente
CMD ["node", "server.js"]
