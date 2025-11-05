# 🧪 US 3.2.4 - Testing Guide

## Como Testar a Implementação RBAC

Este guia fornece exemplos práticos para testar todos os aspectos da implementação RBAC.

---

## 📋 Pré-requisitos

1. Backend rodando em `http://localhost:5005`
2. Frontend rodando em `http://localhost:4200`
3. Keycloak rodando em `http://localhost:8080`
4. Pelo menos 3 users criados no Keycloak com roles diferentes:
   - User Admin
   - User Manager
   - User Employee

---

## 🔧 Setup Inicial

### 1. Criar Users no Sistema

Primeiro, você precisa criar users no sistema interno com roles:

```bash
# Login como Admin no Keycloak e obter token
# Depois criar users no sistema:

# Criar Admin
curl -X POST http://localhost:5005/api/user \
  -H "Authorization: Bearer <ADMIN_KEYCLOAK_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "externalId": "keycloak-user-id-1",
    "email": "admin@absantee.com",
    "name": "Admin User",
    "role": "Admin",
    "isActive": true
  }'

# Criar Manager
curl -X POST http://localhost:5005/api/user \
  -H "Authorization: Bearer <ADMIN_KEYCLOAK_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "externalId": "keycloak-user-id-2",
    "email": "manager@absantee.com",
    "name": "Manager User",
    "role": "Manager",
    "isActive": true
  }'

# Criar Employee
curl -X POST http://localhost:5005/api/user \
  -H "Authorization: Bearer <ADMIN_KEYCLOAK_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "externalId": "keycloak-user-id-3",
    "email": "employee@absantee.com",
    "name": "Employee User",
    "role": "Employee",
    "isActive": true
  }'
```

---

## 🧪 Testes Backend

### Teste 1: Acesso Não Autenticado (401)

```bash
# GET sem token - deve retornar 401
curl -X GET http://localhost:5005/api/staff

# Resultado esperado:
# Status: 401 Unauthorized

# POST sem token - deve retornar 401
curl -X POST http://localhost:5005/api/staff \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com"}'

# Resultado esperado:
# Status: 401 Unauthorized
```

### Teste 2: Acesso com Role Insuficiente (403)

```bash
# Employee tentando criar staff (só Admin pode)
curl -X POST http://localhost:5005/api/staff \
  -H "Authorization: Bearer <EMPLOYEE_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "mecanographicNumber": "M12345",
    "name": "Test Staff",
    "email": "test@test.com",
    "phoneNumber": "123456789",
    "qualifications": []
  }'

# Resultado esperado:
# Status: 403 Forbidden
# Log no console: 🚫 UNAUTHORIZED ACCESS ATTEMPT

# Employee tentando fazer search (só Manager/Admin podem)
curl -X GET "http://localhost:5005/api/staff/search?name=test" \
  -H "Authorization: Bearer <EMPLOYEE_TOKEN>"

# Resultado esperado:
# Status: 403 Forbidden
```

### Teste 3: Acesso Autorizado (200/201)

```bash
# Admin criando staff (permitido)
curl -X POST http://localhost:5005/api/staff \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "mecanographicNumber": "M12345",
    "name": "John Doe",
    "email": "john@test.com",
    "phoneNumber": "123456789",
    "qualifications": []
  }'

# Resultado esperado:
# Status: 201 Created
# Body: Dados do staff criado

# Manager buscando staff (permitido)
curl -X GET "http://localhost:5005/api/staff/search?name=John" \
  -H "Authorization: Bearer <MANAGER_TOKEN>"

# Resultado esperado:
# Status: 200 OK
# Body: Lista de staff

# Employee visualizando staff (permitido)
curl -X GET http://localhost:5005/api/staff \
  -H "Authorization: Bearer <EMPLOYEE_TOKEN>"

# Resultado esperado:
# Status: 403 Forbidden (GetAll é só para Manager/Admin)

# Employee visualizando staff específico (permitido)
curl -X GET http://localhost:5005/api/staff/1 \
  -H "Authorization: Bearer <EMPLOYEE_TOKEN>"

# Resultado esperado:
# Status: 200 OK
# Body: Dados do staff
```

### Teste 4: Verificar Logs

```bash
# Após fazer uma tentativa não autorizada, verificar logs:
# No console do backend, deve aparecer:

🚫 UNAUTHORIZED ACCESS ATTEMPT - User: keycloak-user-id-3, Role: Employee, 
   Path: POST /api/staff, IP: 127.0.0.1, Time: 2025-01-05T10:30:00Z
```

---

## 🌐 Testes Frontend

### Teste 1: Proteção de Rotas - Não Autenticado

1. Abrir browser em modo anônimo/incognito
2. Navegar para `http://localhost:4200/admin`
3. **Esperado:** Redirect automático para login do Keycloak
4. **Verificar console:** 
   ```
   🔒 Unauthorized access attempt to: /admin
   User not authenticated, redirecting to login
   ```

### Teste 2: Proteção de Rotas - Role Insuficiente

1. Fazer login como **Employee**
2. Tentar navegar para `http://localhost:4200/admin`
3. **Esperado:** 
   - Redirect para `/access-denied`
   - Página mostra:
     - "Access Denied"
     - Attempted URL: `/admin`
     - Your Role: `Employee`
     - Required Roles: `Admin`
4. **Verificar console:**
   ```
   🚫 User role 'Employee' not allowed for: /admin - Required roles: Admin
   ```

### Teste 3: Acesso Autorizado

1. Fazer login como **Admin**
2. Navegar para `http://localhost:4200/admin`
3. **Esperado:** Página carrega normalmente
4. **Verificar console:**
   ```
   ✅ Access granted to: /admin - User role: Admin
   ```

### Teste 4: UI Condicional (Dashboard)

1. Fazer login como **Employee**
2. Navegar para `http://localhost:4200/dashboard`
3. **Esperado:** 
   - Ver informações do user
   - Ver card "Employee Portal"
   - NÃO ver cards "Admin Panel" ou "Manager Dashboard"

4. Logout e login como **Manager**
5. Navegar para `http://localhost:4200/dashboard`
6. **Esperado:**
   - Ver card "Manager Dashboard"
   - Ver card "Management Reports"
   - NÃO ver card "Admin Panel"

7. Logout e login como **Admin**
8. Navegar para `http://localhost:4200/dashboard`
9. **Esperado:**
   - Ver TODOS os cards
   - Ver "Admin Panel"
   - Ver "Management Reports"

### Teste 5: Botões Condicionais

No dashboard, verificar botões visíveis:

**Como Employee:**
- ✅ "View Public Data" (visível)
- ❌ "Create New User" (oculto)
- ❌ "Create Staff" (oculto)
- ❌ "Delete Data" (oculto)

**Como Manager:**
- ✅ "View Public Data" (visível)
- ✅ "Create Staff" (visível)
- ✅ "Update Records" (visível)
- ❌ "Create New User" (oculto)
- ❌ "Delete Data" (oculto)

**Como Admin:**
- ✅ Todos os botões visíveis

---

## 📊 Matriz de Testes por Endpoint

### Staff Controller

| Endpoint | Method | Admin | Manager | Employee | Anônimo |
|----------|--------|-------|---------|----------|---------|
| `/api/staff` | GET | ✅ 200 | ✅ 200 | ❌ 403 | ❌ 401 |
| `/api/staff/{id}` | GET | ✅ 200 | ✅ 200 | ✅ 200 | ❌ 401 |
| `/api/staff/search` | GET | ✅ 200 | ✅ 200 | ❌ 403 | ❌ 401 |
| `/api/staff` | POST | ✅ 201 | ❌ 403 | ❌ 403 | ❌ 401 |
| `/api/staff/{id}` | PUT | ✅ 204 | ✅ 204 | ❌ 403 | ❌ 401 |
| `/api/staff/{id}/deactivate` | PATCH | ✅ 204 | ❌ 403 | ❌ 403 | ❌ 401 |

### Vessel Controller

| Endpoint | Method | Admin | Manager | Employee | Anônimo |
|----------|--------|-------|---------|----------|---------|
| `/api/vessel` | GET | ✅ 200 | ✅ 200 | ✅ 200 | ❌ 401 |
| `/api/vessel/{id}` | GET | ✅ 200 | ✅ 200 | ✅ 200 | ❌ 401 |
| `/api/vessel` | POST | ✅ 201 | ✅ 201 | ❌ 403 | ❌ 401 |
| `/api/vessel/{id}` | PUT | ✅ 204 | ✅ 204 | ❌ 403 | ❌ 401 |

### Dock Controller

| Endpoint | Method | Admin | Manager | Employee | Anônimo |
|----------|--------|-------|---------|----------|---------|
| `/api/dock` | GET | ✅ 200 | ✅ 200 | ✅ 200 | ❌ 401 |
| `/api/dock/{id}` | GET | ✅ 200 | ✅ 200 | ✅ 200 | ❌ 401 |
| `/api/dock` | POST | ✅ 201 | ❌ 403 | ❌ 403 | ❌ 401 |

---

## 🔍 Como Obter Tokens de Teste

### Método 1: Via Postman

1. Criar request OAuth 2.0
2. Token URL: `http://localhost:8080/realms/absantee/protocol/openid-connect/token`
3. Client ID: `absantee-backend`
4. Username/Password: suas credenciais
5. Copiar Access Token

### Método 2: Via Frontend (Developer Tools)

1. Fazer login no frontend
2. Abrir DevTools (F12)
3. Console → digitar:
   ```javascript
   sessionStorage.getItem('access_token')
   // ou
   localStorage.getItem('access_token')
   ```
4. Copiar o token

### Método 3: Via curl

```bash
curl -X POST http://localhost:8080/realms/absantee/protocol/openid-connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=password" \
  -d "client_id=absantee-backend" \
  -d "username=admin@absantee.com" \
  -d "password=your-password"

# Extrair access_token do response JSON
```

---

## ✅ Checklist de Testes

### Backend
- [ ] 401 retornado para requests sem token
- [ ] 403 retornado para requests com role insuficiente
- [ ] 200/201 retornado para requests autorizados
- [ ] Logs aparecem no console para tentativas não autorizadas
- [ ] Logs contêm: User ID, Role, Path, IP, Timestamp
- [ ] Admin pode criar/atualizar/deletar
- [ ] Manager pode atualizar mas não deletar
- [ ] Employee pode apenas visualizar

### Frontend
- [ ] Redirect para login quando não autenticado
- [ ] Redirect para /access-denied quando role insuficiente
- [ ] Access denied page mostra URL tentada
- [ ] Access denied page mostra role atual
- [ ] Access denied page mostra roles necessárias
- [ ] Dashboard mostra apenas cards do role do user
- [ ] Botões aparecem/desaparecem baseado no role
- [ ] Console mostra logs de tentativas não autorizadas

### Integração
- [ ] Token do Keycloak é validado corretamente
- [ ] Role interno é carregado do banco de dados
- [ ] Claims são adicionadas ao token
- [ ] Frontend recebe role via API `/api/user/role`
- [ ] Guards funcionam em conjunto (auth + role)
- [ ] Logout limpa role e redireciona corretamente

---

## 🐛 Troubleshooting

### Problema: Sempre recebo 401

**Solução:**
1. Verificar se Keycloak está rodando
2. Verificar se token não expirou
3. Verificar configuração em `appsettings.json`:
   ```json
   "Keycloak": {
     "Authority": "http://localhost:8080/realms/absantee",
     "Audience": "absantee-backend"
   }
   ```

### Problema: Sempre recebo 403 mesmo com role correto

**Solução:**
1. Verificar se user existe no banco de dados
2. Verificar se role está ativo (`IsActive = true`)
3. Verificar logs para ver qual role está sendo detectado
4. Verificar claims transformation no console:
   ```
   ✅ Added internal role 'Admin' to user claims
   ```

### Problema: Frontend não redireciona para access-denied

**Solução:**
1. Verificar se guards estão na ordem correta: `[authGuard, roleGuard(...)]`
2. Verificar se rota `/access-denied` existe em `app.routes.ts`
3. Verificar console do browser para mensagens de erro

### Problema: UI não mostra/esconde elementos

**Solução:**
1. Verificar se diretiva está importada no component
2. Verificar sintaxe: `*hasRole="'Admin'"` (com aspas)
3. Verificar se `userRole$` observable tem valor
4. Verificar console: `this.authzService.getUserRole()`

---

## 📝 Exemplo de Teste Completo

```bash
#!/bin/bash
# Script de teste automatizado

echo "=== Teste RBAC Completo ==="

# Configuração
BACKEND_URL="http://localhost:5005"
ADMIN_TOKEN="your-admin-token-here"
MANAGER_TOKEN="your-manager-token-here"
EMPLOYEE_TOKEN="your-employee-token-here"

echo ""
echo "1. Testando acesso não autenticado..."
curl -s -o /dev/null -w "Status: %{http_code}\n" \
  -X GET $BACKEND_URL/api/staff

echo ""
echo "2. Testando Employee tentando criar staff (deve dar 403)..."
curl -s -o /dev/null -w "Status: %{http_code}\n" \
  -X POST $BACKEND_URL/api/staff \
  -H "Authorization: Bearer $EMPLOYEE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com"}'

echo ""
echo "3. Testando Admin criando staff (deve dar 201)..."
curl -s -o /dev/null -w "Status: %{http_code}\n" \
  -X POST $BACKEND_URL/api/staff \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"mecanographicNumber":"M999","name":"Test","email":"test@test.com","phoneNumber":"123456789"}'

echo ""
echo "4. Testando Manager fazendo search (deve dar 200)..."
curl -s -o /dev/null -w "Status: %{http_code}\n" \
  -X GET "$BACKEND_URL/api/staff/search?name=Test" \
  -H "Authorization: Bearer $MANAGER_TOKEN"

echo ""
echo "=== Testes Completos ==="
```

---

**Boa sorte com os testes! 🧪✨**

