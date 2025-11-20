# LEI-SEM5-PI-2025-26-3DF-02

## Absantee - Port Management System

Sistema de gestão portuária com autenticação via Keycloak.

## Pré-requisitos

- **Docker Desktop** (para correr todos os serviços em desenvolvimento)
- **Node.js 18.x ou 20.x** (apenas se quiser correr o frontend fora de Docker)
- **.NET 8 SDK** (apenas se quiser correr o backend fora de Docker)

## Início Rápido (DEV LOCAL COM DOCKER)

Esta é a forma mais simples de trabalhar em desenvolvimento: tudo corre em Docker na tua máquina.

### 1. Garantir que o `.env` existe

Na raiz do projeto (`LAPR5/`) certifica-te de que tens um ficheiro `.env` com as variáveis necessárias. O repositório já traz um `.env` preparado para desenvolvimento local; normalmente não precisas de mexer.

Se por algum motivo ele não existir, cria um novo `.env` com base no exemplo que tens documentado no projeto (ver `ENV_SETUP.md`).

### 2. Subir tudo em desenvolvimento

Na raiz do projeto (`LAPR5/`):

```bash
# Parar qualquer stack antiga (opcional, mas recomendado)
docker compose down

# Build de todas as imagens e arranque dos containers em background
docker compose up -d --build
```

Na **primeira vez** isto pode demorar alguns minutos (build das imagens do backend, planning API e frontend).

Quando terminar, deves ter:

- Frontend em: `http://localhost:4200`
- Backend Swagger em: `http://localhost:5005/swagger`
- Planning API Swagger em: `http://localhost:5003/swagger`
- Keycloak em: `http://localhost:8080`

### 3. Ver o estado e logs

```bash
# Ver estado dos containers
docker compose ps

# Ver logs de todos os serviços (Ctrl+C para sair)
docker compose logs -f

# Ver logs só do backend
docker compose logs -f backend

# Ver logs só do frontend
docker compose logs -f frontend

# Ver logs só do Keycloak
docker compose logs -f keycloak
```

### 4. Fazer alterações e rebuild rápido

Sempre que alterares código, podes rebuildar só o serviço relevante:

```bash
# Rebuild + restart apenas do frontend (mais rápido)
docker compose up -d --build frontend

# Rebuild + restart apenas do backend
docker compose up -d --build backend

# Rebuild + restart apenas da planning API
docker compose up -d --build planning-api
```

Em geral:

- Alteraste **Angular** → `docker compose up -d --build frontend`
- Alteraste **WebApi (.NET)** → `docker compose up -d --build backend`
- Alteraste **Planning.WebApi** → `docker compose up -d --build planning-api`

### 5. Parar e limpar

Se quiseres parar os containers, mas manter os dados (volumes):

```bash
# Para todos os serviços mas mantém volumes (base de dados, etc.)
docker compose down
```

Se quiseres fazer uma limpeza mais agressiva (atenção: perde dados da BD):

```bash
# Para tudo e remove volumes (dados da BD, etc.)
docker compose down -v

# Opcional: limpar imagens e cache de build antigos
docker system prune -af
```

Depois podes voltar a subir tudo normalmente com:

```bash
docker compose up -d --build
```

---

## Outras Formas de Desenvolvimento (Opcional)

Se preferires, também podes correr o backend e/ou frontend fora de Docker para debugging mais fino.

### Backend (.NET) sem Docker

```bash
cd WebApi

dotnet restore
dotnet build

# Corre em http://localhost:5005
DOTNET_ENVIRONMENT=Development dotnet run
```

> **Nota:** Mesmo assim vais precisar de PostgreSQL e Keycloak a correr (por exemplo, via `docker compose up postgres keycloak`).

### Frontend (Angular) sem Docker

```bash
cd Absantee.Frontend

npm install

# Corre em http://localhost:4200
npm run start
```

> **Nota:** Backend, Keycloak e BD devem estar ativos (podes deixar o `docker compose` a correr só com esses serviços).

---

## Estrutura do Projeto

```
.
├── Absantee.Frontend/          # Frontend Angular
├── WebApi/                     # Backend .NET Web API
├── Application/                # Camada de aplicação
├── Domain/                     # Camada de domínio
├── DataModel/                  # Camada de dados
├── keycloak-config/            # Configuração do Keycloak
│   ├── absantee-realm.json     # Realm pré-configurado
├── docker-compose.yml          # Docker Compose para desenvolvimento local
├── docker-compose.prod.yml     # Docker Compose para VM/produção
├── .env                        # Variáveis de ambiente (não commitado)
└── README.md                   # Este ficheiro
```

## Comandos Úteis

### Docker Compose (Desenvolvimento Local)

```bash
# Iniciar todos os serviços
docker compose up -d --build

# Ver logs de todos os containers
docker compose logs -f

# Ver logs de um container específico
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f keycloak

# Rebuild apenas um serviço (mais rápido)
docker compose up -d --build frontend    # ~30s
docker compose up -d --build backend     # ~1-2min
docker compose up -d --build planning-api

# Verificar status dos containers
docker compose ps

# Parar todos os serviços
docker compose down

# Parar e remover volumes (CUIDADO: perde dados!)
docker compose down -v

# Rebuild completo sem cache
docker compose build --no-cache
docker compose up -d
```

### Keycloak (se rodar separadamente)
```bash
# Iniciar só Keycloak
docker compose up -d keycloak

# Ver logs do Keycloak
docker compose logs -f keycloak

# Reiniciar Keycloak
docker compose restart keycloak
```

### Backend (.NET) - Desenvolvimento sem Docker

Se quiser rodar o backend **fora** do Docker (para debugging, por exemplo):

```bash
cd WebApi
dotnet restore               # Instalar dependências
dotnet build                 # Compilar
dotnet run                   # Executar (http://localhost:5005)
dotnet test                  # Executar testes
```

**Nota:** Keycloak e PostgreSQL ainda precisam estar rodando via Docker.

### Frontend (Angular) - Desenvolvimento sem Docker

Se quiser rodar o frontend **fora** do Docker (para hot-reload mais rápido):

```bash
cd Absantee.Frontend
npm install                  # Instalar dependências
npm run start                # Executar (http://localhost:4200)
npm run build                # Build para produção
npm test                     # Executar testes
```

**Nota:** Backend, Keycloak e PostgreSQL ainda precisam estar rodando.

## Troubleshooting

### Ficheiro .env não encontrado
O ficheiro `.env` deve estar na raiz do projeto. Verifique se existe e contém as variáveis necessárias (ver exemplo no próprio ficheiro).

### Porta 8080 já em uso (Keycloak)
Altere a porta no `docker compose.yml` e no `Absantee.Frontend/src/app/auth/auth.config.ts`.

### Porta 5005 já em uso (Backend)
Altere a porta no `WebApi/Properties/launchSettings.json`.

### Erro ao iniciar o frontend (Node.js)
- Use Node.js LTS (18.x ou 20.x)
- Apague `node_modules` e `package-lock.json` e execute `npm install` novamente

### Keycloak não conecta
- Verifique se o Docker está a correr
- Verifique se o Keycloak está pronto: `docker compose logs --follow keycloak`
- Aguarde 30-60 segundos após `docker compose up`
- Certifique-se de que o ficheiro `.env` existe e tem as credenciais corretas

## Segurança

### Desenvolvimento
- ✅ Passwords em ficheiro `.env` (não commitado ao repositório)
- ✅ Ficheiro `.env.local` como template (com valores padrão)
- ✅ Passwords temporárias nos utilizadores (forçam alteração no primeiro login)
- ✅ `.gitignore` configurado para proteger o ficheiro `.env`

### Produção
**IMPORTANTE:** As credenciais padrão são APENAS para desenvolvimento!

Em produção, deve:
1. ✅ Usar passwords fortes e únicas (nunca use `admin`/`admin`)
2. ✅ Usar HTTPS (`requireHttps: true` no auth.config.ts)
3. ✅ Usar base de dados externa (PostgreSQL, MySQL)
4. ✅ Configurar políticas de senha fortes no Keycloak
5. ✅ Ativar 2FA/MFA
6. ✅ Usar gestão de segredos (Azure Key Vault, AWS Secrets Manager, etc.)
7. ✅ Rotacionar passwords regularmente
8. ✅ Nunca commitar o ficheiro `.env` ao repositório

## 🔧 Desenvolvimento Local

### Workflow Recomendado

1. **Iniciar ambiente:**
   ```bash
   docker compose up -d --build
   ```

2. **Fazer mudanças no código:**
   - Editar arquivos em VS Code, IntelliJ, etc.

3. **Rebuild o serviço alterado:**
   ```bash
   # Frontend (~30s)
   docker compose up -d --build frontend
   
   # Backend (~1-2min)
   docker compose up -d --build backend
   
   # Planning API (~1-2min)
   docker compose up -d --build planning-api
   ```

4. **Ver logs para debug:**
   ```bash
   docker compose logs -f backend
   ```

5. **Testar:**
   - Frontend: http://localhost:4200
   - Backend Swagger: http://localhost:5005/swagger

6. **Quando tudo funcionar, fazer commit:**
   ```bash
   git add .
   git commit -m "Feature: descrição"
   git push origin main
   ```

7. **Deploy automático na VM:**
   - GitHub Actions faz build e deploy automaticamente
   - Aguardar ~7-13 minutos
   - Testar em http://10.9.10.31:4200

### Comandos Mais Usados

```bash
# Iniciar tudo
docker compose up -d --build

# Ver logs
docker compose logs -f

# Rebuild só frontend (rápido)
docker compose up -d --build frontend

# Rebuild só backend
docker compose up -d --build backend

# Parar tudo
docker compose down

# Limpar e rebuild completo
docker compose down -v
docker compose build --no-cache
docker compose up -d
```
