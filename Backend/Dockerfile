# ==========================================
# 🐳 DOCKERFILE PARA PRODUCCIÓN - PRISMA CLOUD
# ==========================================

FROM node:18-alpine

# Instalar dependencias del sistema
RUN apk add --no-cache \
    openssl \
    openssl-dev \
    python3 \
    make \
    g++ \
    bash \
    && rm -rf /var/cache/apk/*

# Crear usuario no-root
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
COPY prisma ./prisma/

# Instalar dependencias
RUN npm install && npm cache clean --force
RUN npm install -g prisma@latest

# Generar cliente de Prisma
ENV OPENSSL_CONF=/etc/ssl/
RUN npx prisma generate

# Copiar código fuente
COPY . .

# Asegurar permisos
RUN chmod +x /app/start.sh
RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 5000

ENV NODE_ENV=production
ENV OPENSSL_CONF=/etc/ssl/
ENV PORT=5000
ENV HOST=0.0.0.0

CMD ["/bin/bash", "/app/start.sh"]
