# Test-ActivationFlow.ps1
# Script para testar o fluxo completo da US 3.2.6
# Autor: Sistema
# Data: 2025-11-22

param(
    [string]$BaseUrl = "http://10.9.10.31:5005",
    [string]$FrontendUrl = "http://10.9.10.31:4200",
    [string]$TestEmail = "activation.test@example.com",
    [string]$TestName = "Activation Test User"
)

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "US 3.2.6 - Teste de Fluxo de Ativação" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Cores para output
$Success = "Green"
$Error = "Red"
$Info = "Yellow"
$Debug = "Gray"

# Função para fazer requests HTTP
function Invoke-ApiRequest {
    param(
        [string]$Method,
        [string]$Uri,
        [object]$Body = $null,
        [hashtable]$Headers = @{}
    )

    try {
        $params = @{
            Method = $Method
            Uri = $Uri
            Headers = $Headers
            ContentType = "application/json"
        }

        if ($Body) {
            $params.Body = ($Body | ConvertTo-Json -Depth 10)
        }

        $response = Invoke-RestMethod @params
        return @{ Success = $true; Data = $response }
    }
    catch {
        $errorDetails = $_.ErrorDetails.Message
        if ($errorDetails) {
            try {
                $errorObj = $errorDetails | ConvertFrom-Json
                return @{ Success = $false; Error = $errorObj }
            }
            catch {
                return @{ Success = $false; Error = $errorDetails }
            }
        }
        return @{ Success = $false; Error = $_.Exception.Message }
    }
}

# 1. Testar conexão com backend
Write-Host "1. Testando conexão com backend..." -ForegroundColor $Info
$healthCheck = Invoke-ApiRequest -Method GET -Uri "$BaseUrl/"
if ($healthCheck.Success) {
    Write-Host "✅ Backend está online" -ForegroundColor $Success
} else {
    Write-Host "❌ Backend não está acessível: $($healthCheck.Error)" -ForegroundColor $Error
    exit 1
}
Write-Host ""

# 2. Criar utilizador inativo
Write-Host "2. Criando utilizador inativo..." -ForegroundColor $Info
$externalId = "test-activation-$(Get-Random -Minimum 1000 -Maximum 9999)"
$userBody = @{
    externalId = ""  # Vazio - será preenchido durante ativação
    email = $TestEmail
    name = $TestName
    role = "Viewer"
    isActive = $false
}

$createUser = Invoke-ApiRequest -Method POST -Uri "$BaseUrl/api/user" -Body $userBody
if ($createUser.Success) {
    $userId = $createUser.Data.userId
    Write-Host "✅ Utilizador criado com ID: $userId" -ForegroundColor $Success
    Write-Host "   Email: $($createUser.Data.email)" -ForegroundColor $Debug
    Write-Host "   ExternalId: $($createUser.Data.externalId)" -ForegroundColor $Debug
    Write-Host "   IsActive: $($createUser.Data.isActive)" -ForegroundColor $Debug
} else {
    Write-Host "❌ Falha ao criar utilizador: $($createUser.Error)" -ForegroundColor $Error
    Write-Host "   NOTA: Se o user já existe, continue o teste manualmente" -ForegroundColor $Info

    # Tentar buscar o user existente
    Write-Host "`nTentando buscar utilizador existente..." -ForegroundColor $Info
    $getUsers = Invoke-ApiRequest -Method GET -Uri "$BaseUrl/api/user"
    if ($getUsers.Success) {
        $existingUser = $getUsers.Data | Where-Object { $_.email -eq $TestEmail } | Select-Object -First 1
        if ($existingUser) {
            $userId = $existingUser.userId
            Write-Host "✅ Utilizador encontrado com ID: $userId" -ForegroundColor $Success
        } else {
            Write-Host "❌ Utilizador não encontrado" -ForegroundColor $Error
            exit 1
        }
    } else {
        exit 1
    }
}
Write-Host ""

# 3. Gerar link de ativação
Write-Host "3. Gerando link de ativação..." -ForegroundColor $Info
$generateLink = Invoke-ApiRequest -Method POST -Uri "$BaseUrl/api/user/$userId/generate-activation-link"
if ($generateLink.Success) {
    $token = $generateLink.Data.token
    $activationLink = $generateLink.Data.activationLink
    $expiresAt = $generateLink.Data.expiresAt

    Write-Host "✅ Link de ativação gerado" -ForegroundColor $Success
    Write-Host "   Token: $token" -ForegroundColor $Debug
    Write-Host "   Expira em: $expiresAt" -ForegroundColor $Debug
    Write-Host ""
    Write-Host "📧 Link de ativação (copie e cole no browser):" -ForegroundColor $Info
    Write-Host "   $activationLink" -ForegroundColor Cyan
} else {
    Write-Host "❌ Falha ao gerar link: $($generateLink.Error)" -ForegroundColor $Error
    exit 1
}
Write-Host ""

# 4. Verificar status do token
Write-Host "4. Verificando status do token..." -ForegroundColor $Info
$checkToken = Invoke-ApiRequest -Method GET -Uri "$BaseUrl/api/activate/check?token=$token"
if ($checkToken.Success) {
    Write-Host "✅ Token válido" -ForegroundColor $Success
    Write-Host "   User ID: $($checkToken.Data.userId)" -ForegroundColor $Debug
    Write-Host "   Is Valid: $($checkToken.Data.isValid)" -ForegroundColor $Debug
    Write-Host "   Is Consumed: $($checkToken.Data.isConsumed)" -ForegroundColor $Debug
    Write-Host "   Is Expired: $($checkToken.Data.isExpired)" -ForegroundColor $Debug
} else {
    Write-Host "⚠️ Falha ao verificar token: $($checkToken.Error)" -ForegroundColor $Error
}
Write-Host ""

# 5. Instruções para teste manual
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "PRÓXIMOS PASSOS - TESTE MANUAL" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "5. Testar fluxo completo no browser:" -ForegroundColor $Info
Write-Host ""
Write-Host "   a) Abra o link de ativação no browser (copie da linha acima)" -ForegroundColor $Info
Write-Host "      OU navegue para: $FrontendUrl/activate?token=$token" -ForegroundColor $Debug
Write-Host ""
Write-Host "   b) Será redirecionado para Keycloak - faça login com:" -ForegroundColor $Info
Write-Host "      Email: $TestEmail" -ForegroundColor Cyan
Write-Host "      Password: (a senha que definiu no Keycloak)" -ForegroundColor Cyan
Write-Host ""
Write-Host "   c) Após login, será redirecionado de volta ao frontend" -ForegroundColor $Info
Write-Host "      e a ativação deve completar automaticamente" -ForegroundColor $Info
Write-Host ""
Write-Host "   d) Deve ver a mensagem 'Conta Ativada com Sucesso!'" -ForegroundColor $Success
Write-Host ""
Write-Host "IMPORTANTE: Certifique-se que o utilizador existe no Keycloak!" -ForegroundColor Yellow
Write-Host "   - Acesse: http://10.9.10.31:8080/admin" -ForegroundColor $Debug
Write-Host "   - Login: admin / admin" -ForegroundColor $Debug
Write-Host "   - Realm: absantee" -ForegroundColor $Debug
Write-Host "   - Users > Add User" -ForegroundColor $Debug
Write-Host "   - Email: $TestEmail" -ForegroundColor $Debug
Write-Host ""

# 6. Opção de teste direto (bypass OAuth)
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "OPÇÃO ALTERNATIVA - TESTE DIRETO" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Para testar a ativação SEM OAuth (debug):" -ForegroundColor $Info
Write-Host ""

$confirmDirect = Read-Host "Deseja executar ativação direta (bypass OAuth)? (S/N)"
if ($confirmDirect -eq "S" -or $confirmDirect -eq "s") {
    Write-Host ""
    Write-Host "Executando ativação direta..." -ForegroundColor $Info
    $directActivation = Invoke-ApiRequest -Method POST -Uri "$BaseUrl/api/activate/direct" -Body @{ token = $token }

    if ($directActivation.Success) {
        Write-Host "✅ Ativação concluída com sucesso!" -ForegroundColor $Success
        Write-Host "   Mensagem: $($directActivation.Data.message)" -ForegroundColor $Debug
        Write-Host "   User: $($directActivation.Data.user | ConvertTo-Json)" -ForegroundColor $Debug
        Write-Host ""
        Write-Host "⚠️ NOTA: Esta foi uma ativação direta (sem OAuth)" -ForegroundColor Yellow
        Write-Host "   Em produção, o fluxo OAuth completo deve ser usado" -ForegroundColor Yellow
    } else {
        Write-Host "❌ Falha na ativação: $($directActivation.Error)" -ForegroundColor $Error
    }
} else {
    Write-Host "Teste direto cancelado. Use o fluxo manual no browser." -ForegroundColor $Info
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Teste Completo!" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Logs úteis:" -ForegroundColor $Info
Write-Host "  Backend: docker logs absantee-backend -f --tail=100" -ForegroundColor $Debug
Write-Host "  Frontend: Browser DevTools > Console" -ForegroundColor $Debug
Write-Host ""

