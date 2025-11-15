# Dockerfile para Frontend Angular
# Multi-stage build: Build + Nginx

# Stage 1: Build da aplicação Angular
FROM node:20-alpine AS build
WORKDIR /app

# Receber argumentos para configurar as URLs no build
ARG API_URL
ARG KEYCLOAK_URL
ARG PLANNING_API_URL

# Copiar package.json e package-lock.json
COPY package*.json ./

# Instalar dependências (usar npm install para evitar falha com lock mismatch)
RUN npm install --legacy-peer-deps

# Copiar código fonte
COPY . .

# Gerar ficheiro de ambiente de produção com as URLs passadas via build-args
RUN mkdir -p src/environments && \
    cat > src/environments/environment.prod.ts <<EOF
export const environment = {
  production: true,
  apiUrl: "${API_URL}",
  keycloakUrl: "${KEYCLOAK_URL}",
  planningApiUrl: "${PLANNING_API_URL}"
};
EOF

# Build de produção
RUN npm run build -- --configuration production

# Stage 2: Servir com Nginx
FROM nginx:alpine
WORKDIR /usr/share/nginx/html

# Remover ficheiros default do nginx
RUN rm -rf ./*

# Copiar build do Angular (ajustado para output padrão do Angular: dist/<project>/browser)
COPY --from=build /app/dist/Absantee.Frontend/browser/ .

# Escrever configuração custom do nginx diretamente (evita problemas de BOM/encoding)
RUN cat > /etc/nginx/conf.d/default.conf <<'EOF'
server {
    listen 80;
    server_name localhost;

    root /usr/share/nginx/html;
    index index.html index.htm;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 30d;
        add_header Cache-Control "public";
    }

    error_page 500 502 503 504 /50x.html;
    location = /50x.html {
        root /usr/share/nginx/html;
    }
}
EOF

# Expor porta 80
EXPOSE 80

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
