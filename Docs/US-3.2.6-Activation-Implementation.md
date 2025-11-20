# US 3.2.6 - Ativação Segura de Utilizador via Link

## Resumo da Implementação

Implementação completa da user story 3.2.6: "Como Utilizador do Sistema recebendo um link de ativação, quero completar o meu primeiro acesso de forma segura através de autenticação, para poder começar a usar o sistema."

## Arquivos Criados/Modificados

### Domain Layer
- **`Domain/Model/ActivationToken.cs`** - Entidade de domínio para tokens de ativação
  - Token seguro gerado com RandomNumberGenerator
  - Validação de expiração
  - Single-use (marcado como consumido após uso)
  
- **`Domain/IRepository/IActivationTokenRepository.cs`** - Interface do repositório

### Data Layer
- **`DataModel/Model/ActivationTokenDataModel.cs`** - Mapeamento EF Core
- **`DataModel/Repository/ActivationTokenRepository.cs`** - Implementação do repositório
- **`DataModel/Repository/AbsanteeContext.cs`** - Adicionada configuração da entidade ActivationToken
- **Migration**: `AddActivationTokens` - Criada automaticamente

### Application Layer
- **`Application/Services/Activation/IActivationService.cs`** - Interface do serviço
- **`Application/Services/Activation/ActivationService.cs`** - Lógica de negócio:
  - Geração de tokens seguros
  - Validação de tokens
  - Verificação de identidade (matching user)
  - Ativação de conta
  
- **`Application/DTO/ActivationDTO.cs`** - DTOs:
  - `ActivationTokenDTO`
  - `ActivationResultDTO`

### API Layer
- **`WebApi/Controllers/ActivationController.cs`** - Endpoints:
  - `GET /api/activate?token={token}` - Inicia processo de ativação
  - `POST /api/auth/complete-activation` - Completa ativação após autenticação OAuth
  
- **`WebApi/Controllers/UserController.cs`** - Adicionado endpoint:
  - `POST /api/user/{externalId}/generate-activation-link` - Gera link para envio por email

- **`WebApi/Program.cs`** - Registrados serviços no DI container
- **`WebApi/appsettings.json`** - Adicionadas configurações Keycloak e Frontend

### Tests
- **`WebApi.IntegrationTests/Tests/ActivationTests.cs`** - 8 testes de integração

## Fluxo de Ativação

### 1. Admin cria utilizador e gera link de ativação
```http
POST /api/user/some-external-id/generate-activation-link
```

**Resposta**:
```json
{
  "token": "randomSecureToken123...",
  "activationLink": "http://localhost:4200/activate?token=randomSecureToken123...",
  "expiresAt": "2025-11-20T15:30:00Z",
  "message": "Activation link generated. Send this link to the user via email."
}
```

### 2. Utilizador clica no link
O frontend faz:
```http
GET /api/activate?token=randomSecureToken123...
```

**Respostas possíveis**:

#### a) Utilizador não autenticado
```json
{
  "requiresAuthentication": true,
  "authorizationUrl": "http://localhost:8080/realms/absantee/protocol/openid-connect/auth?client_id=...",
  "message": "Please authenticate to complete activation"
}
```

Frontend redireciona para Keycloak.

#### b) Utilizador já autenticado
```json
{
  "success": true,
  "message": "Account activated successfully",
  "user": {
    "userId": 1,
    "externalId": "keycloak-sub-123",
    "email": "user@example.com",
    "role": "Viewer",
    "isActive": true
  }
}
```

### 3. Após autenticação no Keycloak
Keycloak redireciona para:
```
http://localhost:4200/auth/callback?code=authCode&state=tokenFromStep1
```

Frontend troca `code` por tokens chamando:
```http
POST /api/auth/complete-activation
Content-Type: application/json

{
  "code": "authCode",
  "token": "randomSecureToken123...",
  "redirectUri": "http://localhost:4200/auth/callback"
}
```

**Resposta de sucesso**:
```json
{
  "success": true,
  "message": "Account activated successfully",
  "user": {
    "userId": 1,
    "externalId": "keycloak-sub-123",
    "email": "user@example.com",
    "role": "Viewer",
    "isActive": true
  },
  "accessToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "idToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "..."
}
```

## Critérios de Aceitação ✅

### ✅ 1. Link redireciona para autenticação via IAM
- Endpoint `/api/activate` retorna URL de autorização Keycloak quando utilizador não está autenticado

### ✅ 2. Verificação de identidade
- Backend compara `sub` do token IAM com `UserExternalId` do ActivationToken
- Se não coincidir, retorna erro `UNAUTHORIZED_USER`
- Se coincidir, ativa conta do utilizador

### ✅ 3. Links expirados/inválidos mostram erro
- Token valida `ExpiresAt` (24h por padrão)
- Token valida se já foi consumido (`IsConsumed`)
- Retorna `invalid_token` ou `EXPIRED_TOKEN`

### ✅ 4. Após ativação, utilizador ganha acesso baseado em roles
- `User.IsActive` é marcado como `true`
- Sistema retorna `UserRoleDTO` com role atribuído
- Frontend pode usar role para determinar permissões

## Como Testar

### Pré-requisitos
1. Keycloak rodando em `http://localhost:8080`
2. Realm `absantee` configurado
3. Client `absantee-frontend` criado no Keycloak
4. Backend rodando em `http://localhost:5005`

### Teste Manual

#### 1. Criar utilizador inativo
```bash
curl -X POST http://localhost:5005/api/user \
  -H "Content-Type: application/json" \
  -d '{
    "externalId": "test-user-123",
    "email": "testuser@example.com",
    "name": "Test User",
    "role": "Viewer",
    "isActive": false
  }'
```

#### 2. Gerar link de ativação
```bash
curl -X POST http://localhost:5005/api/user/test-user-123/generate-activation-link
```

Copie o `activationLink` retornado.

#### 3. Testar link sem autenticação
```bash
curl "http://localhost:5005/api/activate?token=<TOKEN_AQUI>"
```

Deve retornar `requiresAuthentication: true` e URL do Keycloak.

#### 4. Testar verificação de identidade
Criar token para outro utilizador e tentar ativar com utilizador diferente autenticado - deve falhar com `UNAUTHORIZED_USER`.

#### 5. Testar token expirado
Criar token manualmente no BD com `ExpiresAt` no passado - deve falhar com `invalid_token`.

#### 6. Testar token já usado
Ativar com sucesso uma vez, tentar ativar novamente - deve falhar com `EXPIRED_TOKEN`.

### Testes Automatizados

Executar os testes de integração:
```bash
cd WebApi.IntegrationTests
dotnet test --filter "FullyQualifiedName~ActivationTests"
```

**Testes implementados**:
1. ✅ `Activate_WithInvalidToken_ReturnsBadRequest`
2. ✅ `Activate_WithMissingToken_ReturnsBadRequest`
3. ✅ `Activate_WithValidTokenUnauthenticated_ReturnsAuthorizationUrl`
4. ✅ `Activate_WithExpiredToken_ReturnsBadRequest`
5. ✅ `CompleteActivation_WithMismatchedUser_ReturnsBadRequest`
6. ✅ `CompleteActivation_WithMatchingUser_ActivatesAccount`
7. ✅ `CompleteActivation_TokenCanOnlyBeUsedOnce`
8. ✅ `GenerateActivationLink_ReturnsValidUrl`

## Segurança

### Implementações de Segurança
1. **Tokens criptograficamente seguros**: Gerados com `RandomNumberGenerator` (256 bits)
2. **Single-use**: Token marcado como `IsConsumed` após uso
3. **Expiração**: Tokens expiram após 24h (configurável)
4. **Validação de identidade**: OBRIGATÓRIA - sistema compara `sub` claim do IAM com `UserExternalId`
5. **HTTPS recomendado**: Em produção, usar `RequireHttpsMetadata: true`

### Fluxos de Ataque Prevenidos
- ❌ **Token hijacking**: Token só funciona para o utilizador específico
- ❌ **Token reuse**: Token só pode ser usado uma vez
- ❌ **Token guessing**: 256 bits de entropia tornam brute-force inviável
- ❌ **Replay attacks**: Token expirado não funciona

## Próximos Passos (Opcional)

### Funcionalidades Adicionais Sugeridas
1. **Email Service**: Integrar com serviço de email para envio automático
2. **Template de email**: HTML template com link estilizado
3. **Rate limiting**: Prevenir spam de geração de tokens
4. **Audit log**: Registar todas tentativas de ativação
5. **Admin dashboard**: UI para gerenciar tokens pendentes
6. **Notificações**: Alertar utilizador após ativação bem-sucedida

### Melhorias de Produção
1. Configurar HTTPS obrigatório
2. Adicionar monitoring/alerting para tentativas suspeitas
3. Implementar cleanup job para tokens expirados
4. Adicionar testes E2E com Keycloak real
5. Documentar no Swagger/OpenAPI

## Conclusão

A US 3.2.6 está **completamente implementada** com:
- ✅ Backend completo (Domain, Data, Application, API)
- ✅ Validação de segurança (identity matching)
- ✅ Tratamento de erros (tokens inválidos/expirados)
- ✅ Testes de integração
- ✅ Fluxo OAuth2 com Keycloak
- ✅ Documentação

**Status**: PRONTA PARA TESTES/REVISÃO

