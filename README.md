# LEI-SEM5-PI-2025-26-3DF-02

## Absantee - Port Management System

Sistema de gestão portuária com autenticação via Keycloak.

## Pré-requisitos

- **Docker Desktop** (para Keycloak)
- **Node.js 18.x ou 20.x LTS** (para o frontend Angular)
- **.NET 8 SDK** (para o backend)

## Início Rápido

### 1. Clonar o repositório

```bash
git clone <url-do-repositorio>
cd LEI-SEM5-PI-2025-26-3DF-02
```

### 2. Configurar Variáveis de Ambiente

**Importante:** Configure as credenciais do Keycloak antes de iniciar:

```bash
# Copie o ficheiro de exemplo
cp .env.example .env
```

Edite o ficheiro `.env` e altere as passwords (ou mantenha as padrão para desenvolvimento):
- `KEYCLOAK_ADMIN=admin`
- `KEYCLOAK_ADMIN_PASSWORD=admin`

**Nota:** O ficheiro `.env` não é commitado ao repositório (está no `.gitignore`).

### 3. Iniciar o Keycloak (IAM/Autenticação)

```bash
docker-compose up -d
```

Aguarde 30-60 segundos até o Keycloak estar pronto. Verifique em: http://localhost:8080

**Para ver os logs em tempo real:**
```bash
docker-compose logs --follow keycloak
```

**Credenciais do Keycloak Admin:**
- Conforme definido no ficheiro `.env`
- Padrão: Username: `admin` / Password: `admin`

**Utilizadores de teste (realm: absantee):**
- Admin: `admin` / `ChangeMe123!` (temporária - será solicitada alteração no primeiro login)
- User: `testuser` / `ChangeMe123!` (temporária - será solicitada alteração no primeiro login)

### 4. Iniciar o Backend (.NET)

```bash
cd WebApi
dotnet run
```

O backend estará disponível em: http://localhost:5005

### 5. Iniciar o Frontend (Angular)

```bash
cd Absantee.Frontend
npm install
npm start
```

O frontend estará disponível em: http://localhost:4200

### 6. Testar o Login

1. Aceda a http://localhost:4200
2. Clique em "Login with Keycloak"
3. Use as credenciais de teste: `testuser` / `ChangeMe123!`
4. **No primeiro login**, será solicitado que altere a password (porque é temporária)
5. Defina uma nova password segura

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
│   └── README.md               # Documentação do Keycloak
├── docker-compose.yml          # Docker Compose (Keycloak)
├── .env.example                # Template de variáveis de ambiente
├── .env                        # Variáveis de ambiente (não commitado)
└── README.md                   # Este ficheiro
```

## Documentação Adicional

- **Keycloak Setup:** Ver `keycloak-config/README.md`
- **Frontend:** Ver `Absantee.Frontend/README.md`
- **API Docs:** Acesse http://localhost:5005/swagger após iniciar o backend

## Comandos Úteis

### Keycloak
```bash
# Iniciar
docker-compose up -d

# Parar
docker-compose down

# Ver logs (em tempo real)
docker-compose logs --follow keycloak

# Ver logs (últimas 100 linhas)
docker-compose logs --tail=100 keycloak

# Reiniciar (mantendo dados)
docker-compose restart keycloak

# Apagar tudo e recomeçar
docker-compose down -v
docker-compose up -d
```

**Nota:** Em alguns sistemas use `docker compose` (sem hífen).

### Backend
```bash
cd WebApi
dotnet run                    # Iniciar
dotnet build                  # Compilar
dotnet test                   # Executar testes
```

### Frontend
```bash
cd Absantee.Frontend
npm install                   # Instalar dependências
npm start                     # Iniciar (dev mode)
npm run build                 # Build para produção
npm test                      # Executar testes
```

## Troubleshooting

### Ficheiro .env não encontrado
Se receber erro sobre o ficheiro .env não existir:
```bash
cp .env.example .env
```
Depois edite o `.env` conforme necessário.

### Porta 8080 já em uso (Keycloak)
Altere a porta no `docker-compose.yml` e no `Absantee.Frontend/src/app/auth/auth.config.ts`.

### Porta 5005 já em uso (Backend)
Altere a porta no `WebApi/Properties/launchSettings.json`.

### Erro ao iniciar o frontend (Node.js)
- Use Node.js LTS (18.x ou 20.x)
- Apague `node_modules` e `package-lock.json` e execute `npm install` novamente

### Keycloak não conecta
- Verifique se o Docker está a correr
- Verifique se o Keycloak está pronto: `docker-compose logs --follow keycloak`
- Aguarde 30-60 segundos após `docker-compose up`
- Certifique-se de que o ficheiro `.env` existe e tem as credenciais corretas

## Segurança

### Desenvolvimento
- ✅ Passwords em ficheiro `.env` (não commitado ao repositório)
- ✅ Ficheiro `.env.example` como template (sem passwords reais)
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

## Contribuir

1. Crie um branch para a sua feature: `git checkout -b feature/nome-da-feature`
2. Commit as suas alterações: `git commit -m 'Add some feature'`
3. Push para o branch: `git push origin feature/nome-da-feature`
4. Abra um Pull Request

## Licença

[Especificar licença]
