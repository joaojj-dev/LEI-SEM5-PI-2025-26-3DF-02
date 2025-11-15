# 🚀 Quick Start - Docker

## Desenvolvimento Local

### 1. Setup Inicial

```bash
# Criar ficheiro de configuração
cp .env.example .env

# (Opcional) Ajustar variáveis no .env
# Por omissão, já está configurado para desenvolvimento
```

### 2. Arrancar Aplicação

```bash
# Build e arranque de todos os containers
docker-compose up --build

# Ou em background
docker-compose up -d --build
```

### 3. Aceder à Aplicação

- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:5005
- **Planning API**: http://localhost:5003  
- **Keycloak**: http://localhost:8080 (admin/admin)
- **Swagger**: http://localhost:5005/swagger

### 4. Parar Aplicação

```bash
# Parar containers
docker-compose down

# Parar e remover volumes (apaga dados!)
docker-compose down -v
```

---

## Deploy em Produção

Ver guia completo: [DOCKER_DEPLOYMENT.md](DOCKER_DEPLOYMENT.md)

### Resumo Rápido

```bash
# 1. Configurar variáveis
cp .env.production.example .env
nano .env  # Ajustar DOMAIN, passwords, etc.

# 2. Gerar certificados SSL (Let's Encrypt)
sudo certbot certonly --standalone -d seu-dominio.com

# 3. Deploy
docker-compose -f docker-compose.prod.yml up -d --build

# 4. Ver logs
docker-compose -f docker-compose.prod.yml logs -f
```

---

## Comandos Úteis

```bash
# Ver logs em tempo real
docker-compose logs -f

# Rebuild apenas um serviço
docker-compose up -d --build backend

# Executar migrations
docker-compose exec backend dotnet ef database update

# Aceder ao Postgres
docker-compose exec postgres psql -U postgres -d absantee_dev

# Ver status de todos os containers
docker-compose ps
```

---

## Problemas Comuns

### Porta já em uso
```bash
# Verificar processos usando a porta 5005
netstat -ano | findstr :5005  # Windows
lsof -i :5005                 # Linux/Mac

# Ajustar porta no .env
BACKEND_PORT=5006
```

### Erro de permissions (Linux)
```bash
sudo chown -R $USER:$USER .
```

### Reset completo
```bash
docker-compose down -v
docker-compose up --build
```

---

## Estrutura de Ficheiros

```
LAPR5/
├── docker-compose.yml          # Configuração desenvolvimento
├── docker-compose.prod.yml     # Configuração produção
├── .env.example                # Template variáveis ambiente (dev)
├── .env.production.example     # Template variáveis ambiente (prod)
├── WebApi/
│   └── Dockerfile             # Dockerfile Backend
├── Absantee.Frontend/
│   ├── Dockerfile             # Dockerfile Frontend
│   └── nginx.conf             # Configuração Nginx do Frontend
├── Planning.WebApi/
│   └── Dockerfile             # Dockerfile Planning API
└── nginx/
    └── nginx.conf             # Reverse Proxy (produção)
```

---

Para mais detalhes, consulta [DOCKER_DEPLOYMENT.md](DOCKER_DEPLOYMENT.md)

