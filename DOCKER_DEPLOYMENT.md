# Docker e Deployment - Guia Completo
**Última atualização**: 2025-11-14

---

- [Keycloak Docs](https://www.keycloak.org/documentation)
- [Let's Encrypt](https://letsencrypt.org/)
- [Nginx Config](https://nginx.org/en/docs/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Docker Docs](https://docs.docker.com/)

### Links Úteis

- **Bandwidth**: 100 Mbps
- **Disco**: 50GB SSD mínimo
- **RAM**: 8GB mínimo (16GB recomendado)
- **CPU**: 4 cores mínimo

### Recursos Recomendados (Produção)

| Postgres | 5432 | 5432 | Não exposta |
| Keycloak | 8080 | 8080 | Via nginx (443) |
| Planning | 80 | 5003 | Via nginx (443) |
| Backend | 80 | 5005 | Via nginx (443) |
| Frontend | 80 | 4200 | Via nginx (443) |
|---------|---------------|---------------------|----------|
| Serviço | Porta Interna | Porta Externa (dev) | Produção |

### Portas Usadas

## 📝 Notas Finais

---

```
docker system prune -a --volumes
# Limpar sistema Docker

docker-compose down --rmi all
# Remover imagens

docker-compose down -v
# Parar tudo e remover volumes
```bash

### Reset Completo (CUIDADO!)

```
docker-compose exec backend ping postgres
# Testar conectividade entre containers

docker network inspect lapr5_absantee-network
# Inspecionar rede

docker network ls
# Listar redes
```bash

### Problemas de Networking

```
docker inspect absantee-backend-prod
# Inspecionar container

docker-compose config
# Verificar configuração

docker-compose logs backend
# Ver logs detalhados
```bash

### Container não arranca

## 🆘 Troubleshooting

---

```
docker inspect absantee-backend-prod | grep Health -A 10
# Ver status de health
```bash
Todos os serviços têm healthchecks configurados:

### Healthchecks

```
docker-compose -f docker-compose.prod.yml logs > logs_$(date +%Y%m%d).txt
# Exportar logs para ficheiro

docker-compose -f docker-compose.prod.yml logs -f --tail=100
# Ver logs de todos os serviços
```bash

### Logs Centralizados

## 📊 Monitoring

---

```
            docker-compose -f docker-compose.prod.yml exec -T backend dotnet ef database update
            docker-compose -f docker-compose.prod.yml up -d
            docker-compose -f docker-compose.prod.yml build
            git pull
            cd /opt/absantee
          script: |
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          username: ${{ secrets.SERVER_USER }}
          host: ${{ secrets.SERVER_HOST }}
        with:
        uses: appleboy/ssh-action@master
      - name: Deploy to Server
      
      - uses: actions/checkout@v3
    steps:
    runs-on: ubuntu-latest
  deploy:
jobs:

    branches: [main]
  push:
on:

name: Deploy to Production
```yaml

Criar `.github/workflows/deploy.yml`:

### GitHub Actions Example

## 🔄 CI/CD (Opcional)

---

```
0 2 * * * /opt/absantee/backup.sh >> /var/log/absantee-backup.log 2>&1
# Adicionar linha (backup diário às 2h da manhã)
crontab -e
```bash
Adicionar ao cron:

```
echo "Backup concluído: $DATE"

find $BACKUP_DIR -type f -mtime +7 -delete
# Manter apenas últimos 7 dias

docker cp absantee-keycloak-prod:/opt/keycloak/data $BACKUP_DIR/keycloak_$DATE
# Backup Keycloak data

  pg_dump -U absantee_prod absantee_production > $BACKUP_DIR/db_$DATE.sql
docker-compose -f /opt/absantee/docker-compose.prod.yml exec -T postgres \
# Backup Postgres

mkdir -p $BACKUP_DIR

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups/absantee"

# /opt/absantee/backup.sh
#!/bin/bash
```bash
Criar script de backup:

### Backups Automáticos

```
sudo ufw enable
sudo ufw allow 443/tcp  # HTTPS
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 22/tcp   # SSH
```bash

### Configurar Firewall (UFW)

- [ ] Monitoring (Prometheus/Grafana)
- [ ] Backups automáticos da DB
- [ ] Logs centralizados
- [ ] Rate limiting no nginx
- [ ] Postgres não exposto externamente
- [ ] Keycloak em modo produção (não dev)
- [ ] Firewall configurado (apenas 80, 443, 22)
- [ ] .env NÃO commitado no Git
- [ ] Passwords fortes no .env
- [ ] Usar HTTPS (SSL/TLS)

### Checklist de Segurança

## 🔒 Segurança em Produção

---

```
curl https://seu-dominio.com/api/health
# Healthcheck

docker-compose -f docker-compose.prod.yml ps
# Status dos containers
```bash

#### 8. Verificar Health

```
  dotnet ef database update --project /app
docker-compose -f docker-compose.prod.yml exec backend \
# Executar migrations da base de dados
```bash

#### 7. Aplicar Migrations

```
docker-compose -f docker-compose.prod.yml logs -f
# Ver logs

docker-compose -f docker-compose.prod.yml up -d
# Arrancar serviços em background

docker-compose -f docker-compose.prod.yml build
# Build de todas as imagens
```bash

#### 6. Build e Deploy

```
    # - ./nginx/ssl:/etc/nginx/ssl:ro     # Se usar self-signed
    - /etc/letsencrypt:/etc/nginx/ssl:ro  # Se usar Let's Encrypt
    - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
  volumes:
nginx:
```yaml
Montar certificados no nginx:

#### 5. Ajustar docker-compose.prod.yml

```
  -out nginx/ssl/cert.pem
  -keyout nginx/ssl/key.pem \
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
mkdir -p nginx/ssl
```bash

**Opção B: Certificado Self-Signed (Apenas Testes)**

```
ssl_certificate_key /etc/letsencrypt/live/seu-dominio.com/privkey.pem;
ssl_certificate /etc/letsencrypt/live/seu-dominio.com/fullchain.pem;
```nginx
Ajustar nginx.conf:

```
# Certificados ficam em /etc/letsencrypt/live/seu-dominio.com/

sudo certbot certonly --standalone -d seu-dominio.com
# Obter certificado

sudo apt install certbot -y
# Instalar Certbot
```bash

**Opção A: Let's Encrypt (Recomendado - Grátis)**

#### 4. Gerar Certificados SSL

```
POSTGRES_DB=absantee_production
POSTGRES_USER=absantee_prod
KEYCLOAK_ADMIN_PASSWORD=admin_senha_forte_456!
POSTGRES_PASSWORD=senha_segura_aqui_123!
DOMAIN=absantee.exemplo.com
```env
**Configuração mínima necessária**:

```
nano .env
# Editar com nano/vim

cp .env.production.example .env
# Criar .env de produção
```bash

#### 3. Configurar Variáveis de Ambiente

```
scp -r ./LAPR5 user@servidor:/opt/absantee
# Ou via SCP/SFTP

cd lapr5-absantee
git clone https://github.com/seu-usuario/lapr5-absantee.git
# Via Git (recomendado)
```bash

#### 2. Transferir Código para o Servidor

```
newgrp docker
sudo usermod -aG docker $USER
# Adicionar utilizador ao grupo docker

sudo apt install docker-compose-plugin -y
# Instalar Docker Compose

sudo sh get-docker.sh
curl -fsSL https://get.docker.com -o get-docker.sh
# Instalar Docker (se ainda não estiver instalado)

sudo apt update && sudo apt upgrade -y
# Atualizar sistema
```bash

#### 1. Preparar o Servidor

### Setup em Produção

- Portas 80 e 443 abertas no firewall
- Domínio apontado para o IP do servidor
- Docker Compose instalado
- Docker Engine instalado
- Ubuntu/Debian Server 22.04+

### Pré-requisitos no Servidor

## 🌐 Deploy em Produção

---

```
docker-compose exec postgres psql -U postgres -d absantee_dev
# Aceder à shell do Postgres

docker-compose exec backend dotnet ef database update
# Executar migrations manualmente

docker-compose up -d --build backend
# Rebuild apenas um serviço

docker-compose down -v
# Parar e remover volumes (APAGA DADOS!)

docker-compose down
# Parar todos os serviços

docker-compose logs -f backend
# Ver logs de um serviço específico

docker-compose logs -f
# Ver logs de todos os serviços
```bash

### Comandos Úteis

| Postgres | localhost:5432 | postgres / postgres |
| Keycloak Admin | http://localhost:8080 | admin / admin |
| Planning API | http://localhost:5003 | - |
| Backend API | http://localhost:5005 | - |
| Frontend | http://localhost:4200 | - |
|---------|-----|-------------|
| Serviço | URL | Credenciais |

### Acesso aos Serviços (Localhost)

```
docker-compose up -d --build
```bash
Ou em background:

```
docker-compose up --build
```bash
3. **Build e arranque de todos os serviços**:

```
KEYCLOAK_ADMIN_PASSWORD=admin
POSTGRES_PASSWORD=postgres
```env
2. **Ajustar variáveis no .env** (opcional para dev):

```
cp .env.example .env
```bash
1. **Criar ficheiro .env** (copiar de .env.example):

### Setup Inicial

- Docker Compose v2+
- Docker Desktop instalado
### Pré-requisitos

## 🚀 Uso Local (Desenvolvimento)

---

6. **nginx** - Reverse proxy (SSL, load balancing, segurança)
Em produção, adiciona-se:

5. **frontend** - Interface Angular + Nginx
4. **planning-api** - API de planeamento (.NET 8)
3. **backend** - API principal (.NET 8)
2. **keycloak** - Servidor de autenticação/autorização
1. **postgres** - Base de dados PostgreSQL

A aplicação Absantee está agora configurada com 5 containers Docker:

## 📋 Estrutura de Containers


