# 🧪 Guia Prático de Testes - US 3.2.4

## 📋 Pré-requisitos

Antes de começar os testes, certifique-se que tem:

- [ ] Backend rodando em `http://localhost:5005`
- [ ] Frontend rodando em `http://localhost:4200`
- [ ] Keycloak rodando em `http://localhost:8080`
- [ ] Pelo menos 1 user criado no sistema com role Admin

---

## 🚀 Passo a Passo - Configuração Inicial

### 1. Iniciar o Backend

```bash
cd C:\Users\jonny\IdeaProjects\LAPR5\WebApi
dotnet run
```

Verifique se aparece:
```
Now listening on: http://localhost:5005
```

### 2. Iniciar o Frontend

```bash
cd C:\Users\jonny\IdeaProjects\LAPR5\Absantee.Frontend
npm start
# ou
ng serve
```

Verifique se aparece:
```
** Angular Live Development Server is listening on localhost:4200 **
```

### 3. Verificar Keycloak

Acesse: `http://localhost:8080`

Se não estiver rodando:
```bash
# No WSL (se estiver usando WSL)
sudo service docker start
docker-compose up -d
```

---

## 🧪 TESTES BACKEND

### Teste 1: Acesso Sem Autenticação (401 Unauthorized)

#### O que vamos testar:
Verificar se endpoints protegidos retornam 401 quando não há token

#### Como testar:

**Opção A: Usando curl (CMD/PowerShell)**
```bash
curl -X GET http://localhost:5005/api/staff
```

**Opção B: Usando Postman**
1. Criar novo request GET
2. URL: `http://localhost:5005/api/staff`
3. NÃO adicionar Authorization header
4. Enviar request

**Opção C: Usando navegador**
1. Abrir: `http://localhost:5005/api/staff`

**Resultado Esperado:**
- ✅ Status: **401 Unauthorized**
- ✅ No console do backend aparece:
  ```
  🔒 UNAUTHENTICATED ACCESS ATTEMPT - Path: GET /api/staff
  ```

---

### Teste 2: Acesso com Role Insuficiente (403 Forbidden)

#### O que vamos testar:
Verificar se Employee não consegue criar staff (só Admin pode)

#### Como obter token de teste:

**Método 1: Via Frontend**
1. Login no frontend como Employee
2. Abrir DevTools (F12)
3. Console → digitar:
   ```javascript
   sessionStorage.getItem('access_token')
   ```
4. Copiar o token

**Método 2: Via Keycloak direto**
```bash
curl -X POST http://localhost:8080/realms/absantee/protocol/openid-connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=password" \
  -d "client_id=absantee-backend" \
  -d "username=employee@absantee.com" \
  -d "password=SUA_SENHA"
```

#### Como testar:

**Usando curl:**
```bash
curl -X POST http://localhost:5005/api/staff \
  -H "Authorization: Bearer SEU_TOKEN_EMPLOYEE_AQUI" \
  -H "Content-Type: application/json" \
  -d "{\"mecanographicNumber\":\"M999\",\"name\":\"Test\",\"email\":\"test@test.com\",\"phoneNumber\":\"123456789\",\"qualifications\":[]}"
```

**Usando Postman:**
1. Criar novo request POST
2. URL: `http://localhost:5005/api/staff`
3. Headers:
   - Authorization: `Bearer SEU_TOKEN_EMPLOYEE`
   - Content-Type: `application/json`
4. Body (raw JSON):
   ```json
   {
     "mecanographicNumber": "M999",
     "name": "Test Staff",
     "email": "test@test.com",
     "phoneNumber": "123456789",
     "qualifications": []
   }
   ```
5. Enviar

**Resultado Esperado:**
- ✅ Status: **403 Forbidden**
- ✅ No console do backend aparece:
  ```
  🚫 UNAUTHORIZED ACCESS ATTEMPT - User: {id}, Role: Employee, 
     Path: POST /api/staff, IP: 127.0.0.1
  ```
- ✅ Response pode conter mensagem de erro

---

### Teste 3: Acesso Autorizado (200/201 Success)

#### O que vamos testar:
Verificar se Admin consegue criar staff

#### Como testar:

**1. Obter token de Admin** (mesmo processo do Teste 2, mas com user Admin)

**2. Criar staff:**

```bash
curl -X POST http://localhost:5005/api/staff \
  -H "Authorization: Bearer SEU_TOKEN_ADMIN_AQUI" \
  -H "Content-Type: application/json" \
  -d "{\"mecanographicNumber\":\"M888\",\"name\":\"John Doe\",\"email\":\"john@test.com\",\"phoneNumber\":\"987654321\",\"qualifications\":[]}"
```

**Resultado Esperado:**
- ✅ Status: **201 Created**
- ✅ Response contém dados do staff criado
- ✅ No console do backend aparece:
  ```
  Creating new staff member
  ```
- ✅ NÃO aparece log de UNAUTHORIZED ACCESS

**3. Verificar se foi criado:**

```bash
curl -X GET http://localhost:5005/api/staff \
  -H "Authorization: Bearer SEU_TOKEN_MANAGER_OU_ADMIN"
```

**Resultado Esperado:**
- ✅ Status: **200 OK**
- ✅ Lista contém o staff "John Doe"

---

### Teste 4: Verificar Diferentes Endpoints

#### Manager fazendo search (deve funcionar):

```bash
curl -X GET "http://localhost:5005/api/staff/search?name=John" \
  -H "Authorization: Bearer SEU_TOKEN_MANAGER"
```

**Resultado Esperado:**
- ✅ Status: **200 OK**

#### Employee fazendo search (deve falhar):

```bash
curl -X GET "http://localhost:5005/api/staff/search?name=John" \
  -H "Authorization: Bearer SEU_TOKEN_EMPLOYEE"
```

**Resultado Esperado:**
- ✅ Status: **403 Forbidden**

#### Employee visualizando staff específico (deve funcionar):

```bash
curl -X GET "http://localhost:5005/api/staff/1" \
  -H "Authorization: Bearer SEU_TOKEN_EMPLOYEE"
```

**Resultado Esperado:**
- ✅ Status: **200 OK**

---

## 🌐 TESTES FRONTEND

### Teste 1: Proteção de Rota - Não Autenticado

#### O que vamos testar:
Verificar redirect para login quando não autenticado

#### Como testar:

1. **Abrir navegador em modo anónimo/incognito** (CTRL+SHIFT+N no Chrome)
2. Navegar para: `http://localhost:4200/admin`
3. **Observar** o que acontece

**Resultado Esperado:**
- ✅ Você é **redirecionado** para página de login do Keycloak
- ✅ URL muda para algo como: `http://localhost:8080/realms/absantee/protocol/openid-connect/auth?...`
- ✅ No console do navegador (F12) aparece:
  ```
  🔒 Unauthorized access attempt to: /admin
  User not authenticated, redirecting to login
  ```

---

### Teste 2: Proteção de Rota - Role Insuficiente

#### O que vamos testar:
Verificar redirect para Access Denied quando role não é suficiente

#### Como testar:

1. **Fazer login como Employee**
   - Ir para `http://localhost:4200`
   - Fazer login com credenciais Employee
   
2. **Tentar acessar área de Admin**
   - Na barra de endereços, digitar: `http://localhost:4200/admin`
   - Pressionar Enter

**Resultado Esperado:**
- ✅ Você é **redirecionado** para `/access-denied`
- ✅ Página mostra:
  - Título: "🚫 Access Denied"
  - Box com "Attempted URL: /admin"
  - Box com "Your Role: Employee"
  - Box com "Required Roles: Admin"
- ✅ No console do navegador aparece:
  ```
  🚫 User role 'Employee' not allowed for: /admin - Required roles: Admin
  ```

---

### Teste 3: Acesso Autorizado

#### O que vamos testar:
Verificar que Admin consegue acessar área de Admin

#### Como testar:

1. **Fazer logout** (se estiver logado como Employee)
2. **Fazer login como Admin**
3. **Navegar para**: `http://localhost:4200/admin`

**Resultado Esperado:**
- ✅ Página **carrega normalmente**
- ✅ Você vê o conteúdo da área de Admin
- ✅ No console aparece:
  ```
  ✅ Access granted to: /admin - User role: Admin
  ```

---

### Teste 4: Dashboard com UI Condicional

#### O que vamos testar:
Verificar que diferentes roles veem diferentes elementos

#### Como testar:

**1. Como Employee:**

1. Login como Employee
2. Navegar para: `http://localhost:4200/dashboard`
3. **Observar o que é visível**

**Resultado Esperado:**
- ✅ Ver informações do user no topo (nome, role, email)
- ✅ Ver card **"👤 Employee Portal"** (verde)
- ✅ Ver card **"ℹ️ General Information"** (cinza)
- ✅ Ver botão **"View Public Data"**
- ❌ **NÃO** ver card "🔧 Admin Panel"
- ❌ **NÃO** ver card "📊 Manager Dashboard"
- ❌ **NÃO** ver botões: "Create New User", "Create Staff", "Delete Data"

**2. Como Manager:**

1. Fazer logout
2. Login como Manager
3. Navegar para: `http://localhost:4200/dashboard`

**Resultado Esperado:**
- ✅ Ver card **"📊 Manager Dashboard"** (azul)
- ✅ Ver card **"📈 Management Reports"** (degradê rosa/amarelo)
- ✅ Ver card **"ℹ️ General Information"**
- ✅ Ver botões: "Create Staff", "Update Records", "View Public Data"
- ❌ **NÃO** ver card "🔧 Admin Panel"
- ❌ **NÃO** ver card "👤 Employee Portal"
- ❌ **NÃO** ver botões: "Create New User", "Delete Data"

**3. Como Admin:**

1. Fazer logout
2. Login como Admin
3. Navegar para: `http://localhost:4200/dashboard`

**Resultado Esperado:**
- ✅ Ver **TODOS** os cards:
  - "🔧 Admin Panel" (roxo/vermelho)
  - "📈 Management Reports"
  - "ℹ️ General Information"
- ✅ Ver **TODOS** os botões:
  - "Create New User"
  - "Create Staff"
  - "Update Records"
  - "Delete Data"
  - "View Public Data"

---

### Teste 5: Access Denied Page - Detalhes

#### O que vamos testar:
Verificar que a página Access Denied mostra informações úteis

#### Como testar:

1. Login como Employee
2. Tentar acessar: `http://localhost:4200/manager`
3. **Observar a página Access Denied**

**Resultado Esperado:**
- ✅ Título: "🚫 Access Denied"
- ✅ Mensagem: "You do not have permission to access this resource."
- ✅ Box com **"Attempted URL: /manager"**
- ✅ Box com **"Your Role: Employee"**
- ✅ Box com **"Required Roles: Manager"** (em vermelho)
- ✅ Lista de possíveis motivos
- ✅ Botão **"Go to Home"** que funciona

---

## 📊 Tabela de Testes - Checklist

### Backend

| Teste | Endpoint | Role | Esperado | Status |
|-------|----------|------|----------|--------|
| 1 | GET /api/staff | Sem token | 401 | ⬜ |
| 2 | POST /api/staff | Employee | 403 | ⬜ |
| 3 | POST /api/staff | Admin | 201 | ⬜ |
| 4 | GET /api/staff | Manager | 200 | ⬜ |
| 5 | GET /api/staff/search | Employee | 403 | ⬜ |
| 6 | GET /api/staff/search | Manager | 200 | ⬜ |
| 7 | GET /api/staff/1 | Employee | 200 | ⬜ |
| 8 | PATCH /api/staff/M999/deactivate | Manager | 403 | ⬜ |
| 9 | PATCH /api/staff/M999/deactivate | Admin | 204 | ⬜ |
| 10 | PUT /api/staff/M999/update | Manager | 204 | ⬜ |

### Frontend

| Teste | Cenário | Esperado | Status |
|-------|---------|----------|--------|
| 1 | Acesso /admin sem login | Redirect para Keycloak | ⬜ |
| 2 | Employee acessa /admin | Redirect para /access-denied | ⬜ |
| 3 | Admin acessa /admin | Página carrega | ⬜ |
| 4 | Employee vê dashboard | Só card Employee | ⬜ |
| 5 | Manager vê dashboard | Cards Manager + Reports | ⬜ |
| 6 | Admin vê dashboard | Todos os cards | ⬜ |
| 7 | Access Denied mostra URL | Box com URL tentada | ⬜ |
| 8 | Access Denied mostra role | Box com role atual | ⬜ |
| 9 | Botão "Go to Home" | Navega para / | ⬜ |
| 10 | Logs no console | Mensagens aparecem | ⬜ |

---

## 🔍 Verificação de Logs

### Logs do Backend

**Onde ver:** Console onde você rodou `dotnet run`

**O que procurar:**

✅ **Quando acesso não autorizado:**
```
🚫 UNAUTHORIZED ACCESS ATTEMPT - User: {id}, Role: Employee, 
   Path: POST /api/staff, IP: 127.0.0.1, Time: 2025-01-05T10:30:00Z
```

✅ **Quando acesso sem autenticação:**
```
🔒 UNAUTHENTICATED ACCESS ATTEMPT - Path: GET /api/staff, 
   IP: 127.0.0.1, Time: 2025-01-05T10:31:00Z
```

✅ **Quando token validado:**
```
✅ Token validated successfully
```

✅ **Quando role carregada:**
```
✅ Added internal role 'Admin' to user claims
```

### Logs do Frontend

**Onde ver:** Console do navegador (F12 → Console)

**O que procurar:**

✅ **Quando não autenticado:**
```
🔒 Unauthorized access attempt to: /admin
User not authenticated, redirecting to login
```

✅ **Quando role insuficiente:**
```
🚫 User role 'Employee' not allowed for: /admin - Required roles: Admin
```

✅ **Quando acesso autorizado:**
```
✅ Access granted to: /admin - User role: Admin
```

✅ **Quando role carregada:**
```
✅ User role loaded from backend: {userId: 1, role: 'Admin', ...}
```

---

## 🎯 Teste Rápido Completo (5 minutos)

Se tem pouco tempo, faça este teste rápido:

### 1. Backend (2 min)

```bash
# Teste 1: Sem token
curl http://localhost:5005/api/staff
# Esperado: 401

# Teste 2: Com token Employee tentando criar
curl -X POST http://localhost:5005/api/staff \
  -H "Authorization: Bearer SEU_TOKEN_EMPLOYEE" \
  -d '{"name":"Test"}'
# Esperado: 403
```

### 2. Frontend (3 min)

1. Abrir `http://localhost:4200/admin` em modo anónimo
   - Esperado: Redirect para login

2. Login como Employee → ir para `/admin`
   - Esperado: Access Denied

3. Ir para `/dashboard`
   - Esperado: Só ver cards de Employee

---

## ❌ Troubleshooting

### Problema: Backend retorna sempre 401

**Soluções:**
1. Verificar se Keycloak está rodando: `http://localhost:8080`
2. Verificar se token não expirou (tokens expiram em 5-15 min)
3. Gerar novo token
4. Verificar `appsettings.json`:
   ```json
   "Keycloak": {
     "Authority": "http://localhost:8080/realms/absantee"
   }
   ```

### Problema: Frontend não redireciona

**Soluções:**
1. Limpar cache do navegador (CTRL+SHIFT+DEL)
2. Verificar se guards estão em `app.routes.ts`
3. Verificar console do navegador para erros
4. Fazer logout e login novamente

### Problema: Dashboard não mostra cards

**Soluções:**
1. Verificar se role foi carregada: ver console do navegador
2. Fazer logout e login novamente
3. Verificar se user tem role no banco de dados
4. Chamar API manualmente: `GET http://localhost:5005/api/user/role`

### Problema: Não vejo logs no backend

**Soluções:**
1. Verificar se middleware foi adicionado em `Startup.cs`
2. Verificar nível de log em `appsettings.json`:
   ```json
   "Logging": {
     "LogLevel": {
       "Default": "Information"
     }
   }
   ```
3. Reiniciar backend

---

## ✅ Critérios de Sucesso

A US 3.2.4 está funcionando corretamente se:

- [ ] Requests sem token retornam **401**
- [ ] Requests com role insuficiente retornam **403**
- [ ] Requests autorizados retornam **200/201/204**
- [ ] Logs aparecem no console do backend
- [ ] Frontend redireciona para login quando não autenticado
- [ ] Frontend redireciona para `/access-denied` quando role insuficiente
- [ ] Dashboard mostra apenas cards apropriados para cada role
- [ ] Access Denied page mostra informações detalhadas
- [ ] Console do navegador mostra logs de autorização

---

## 📞 Ajuda

Se tiver problemas, consulte:

- **Documentação completa:** `Docs/SprintB/US3.2.4/US_3.2.4_RBAC_Implementation.md`
- **Guia rápido:** `Docs/SprintB/US3.2.4/RBAC_QUICK_START.md`
- **Troubleshooting detalhado:** `Docs/SprintB/US3.2.4/RBAC_TESTING_GUIDE.md`

---

**Boa sorte com os testes! 🧪✨**

