# Script de teste completo para ativação de utilizador
# Executa: .\TestActivation.ps1

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  TESTE DE ATIVAÇÃO DE UTILIZADOR" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

# Configuração
$baseUrl = "http://localhost:5005"

# Função helper para fazer requests
function Invoke-ApiRequest {
    param(
        [string]$Method,
        [string]$Endpoint,
        [object]$Body = $null
    )

    try {
        if ($Body) {
            $json = $Body | ConvertTo-Json -Depth 10
            return Invoke-RestMethod -Uri "$baseUrl$Endpoint" -Method $Method -ContentType "application/json" -Body $json
        } else {
            return Invoke-RestMethod -Uri "$baseUrl$Endpoint" -Method $Method
        }
    }
    catch {
        Write-Host "❌ Erro: $_" -ForegroundColor Red
        if ($_.Exception.Response) {
            $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
            $responseBody = $reader.ReadToEnd()
            Write-Host "Detalhes: $responseBody" -ForegroundColor Yellow
        }
        throw
    }
}

try {
    # PASSO 1: Criar utilizador
    Write-Host "1️⃣  Criando novo utilizador..." -ForegroundColor Cyan

    $randomNum = Get-Random -Minimum 1000 -Maximum 9999
    $userData = @{
        externalId = "test-$randomNum"
        email      = "test$randomNum@example.com"
        name       = "Test User $randomNum"
        role       = "Viewer"
        isActive   = $false
    }

    $createResponse = Invoke-ApiRequest -Method Post -Endpoint "/api/user" -Body $userData

    Write-Host "   ✅ Utilizador criado com sucesso!" -ForegroundColor Green
    Write-Host "   📧 Email: $($createResponse.user.email)" -ForegroundColor White
    Write-Host "   🆔 ExternalId: $($createResponse.user.externalId)" -ForegroundColor White
    Write-Host "   🔗 Link de ativação: $($createResponse.activationLink)" -ForegroundColor White

    # Extrair token do link
    $token = ($createResponse.activationLink -split 'token=')[1]
    Write-Host "   🎟️  Token: $token`n" -ForegroundColor Yellow

    Start-Sleep -Seconds 1

    # PASSO 2: Verificar status do token
    Write-Host "2️⃣  Verificando status do token..." -ForegroundColor Cyan

    $tokenCheck = Invoke-ApiRequest -Method Get -Endpoint "/api/activate/check?token=$token"

    Write-Host "   Token válido: $($tokenCheck.isValid)" -ForegroundColor $(if ($tokenCheck.isValid) { "Green" } else { "Red" })
    Write-Host "   Token expirado: $($tokenCheck.isExpired)" -ForegroundColor $(if ($tokenCheck.isExpired) { "Red" } else { "Green" })
    Write-Host "   Token consumido: $($tokenCheck.isConsumed)" -ForegroundColor $(if ($tokenCheck.isConsumed) { "Yellow" } else { "Green" })
    Write-Host "   Expira em: $($tokenCheck.expiresAt)`n" -ForegroundColor White

    if (-not $tokenCheck.isValid) {
        Write-Host "   ⚠️  Token inválido! Não é possível ativar." -ForegroundColor Red
        exit 1
    }

    Start-Sleep -Seconds 1

    # PASSO 3: Verificar utilizador ANTES da ativação
    Write-Host "3️⃣  Verificando utilizador ANTES da ativação..." -ForegroundColor Cyan

    $userBefore = Invoke-ApiRequest -Method Get -Endpoint "/api/user/$($createResponse.user.externalId)"

    Write-Host "   IsActive ANTES: $($userBefore.isActive)" -ForegroundColor $(if ($userBefore.isActive) { "Green" } else { "Yellow" })

    Start-Sleep -Seconds 1

    # PASSO 4: Ativar utilizador diretamente
    Write-Host "`n4️⃣  Ativando utilizador (método direto)..." -ForegroundColor Cyan

    $activateBody = @{ token = $token }
    $activateResult = Invoke-ApiRequest -Method Post -Endpoint "/api/activate/direct" -Body $activateBody

    if ($activateResult.success) {
        Write-Host "   ✅ UTILIZADOR ATIVADO COM SUCESSO!" -ForegroundColor Green
        Write-Host "   Mensagem: $($activateResult.message)" -ForegroundColor White
        Write-Host "   IsActive: $($activateResult.user.isActive)`n" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FALHA NA ATIVAÇÃO!" -ForegroundColor Red
        Write-Host "   Erro: $($activateResult.error)" -ForegroundColor Red
        Write-Host "   Mensagem: $($activateResult.message)`n" -ForegroundColor Yellow
        exit 1
    }

    Start-Sleep -Seconds 1

    # PASSO 5: Verificar utilizador DEPOIS da ativação
    Write-Host "5️⃣  Verificando utilizador DEPOIS da ativação..." -ForegroundColor Cyan

    $userAfter = Invoke-ApiRequest -Method Get -Endpoint "/api/user/$($createResponse.user.externalId)"

    Write-Host "   IsActive DEPOIS: $($userAfter.isActive)" -ForegroundColor $(if ($userAfter.isActive) { "Green" } else { "Red" })

    Start-Sleep -Seconds 1

    # PASSO 6: Verificar token foi consumido
    Write-Host "`n6️⃣  Verificando se token foi consumido..." -ForegroundColor Cyan

    $tokenAfter = Invoke-ApiRequest -Method Get -Endpoint "/api/activate/check?token=$token"

    Write-Host "   Token consumido: $($tokenAfter.isConsumed)" -ForegroundColor $(if ($tokenAfter.isConsumed) { "Green" } else { "Red" })
    if ($tokenAfter.consumedAt) {
        Write-Host "   Consumido em: $($tokenAfter.consumedAt)" -ForegroundColor White
    }

    # RESULTADO FINAL
    Write-Host "`n============================================" -ForegroundColor Cyan
    Write-Host "  RESULTADO FINAL" -ForegroundColor Cyan
    Write-Host "============================================" -ForegroundColor Cyan

    if ($userAfter.isActive -and $tokenAfter.isConsumed) {
        Write-Host "✅ TESTE PASSOU! Utilizador está ativo na BD!" -ForegroundColor Green
        Write-Host "`nDados finais:" -ForegroundColor White
        Write-Host "  ExternalId: $($userAfter.externalId)" -ForegroundColor White
        Write-Host "  Email: $($userAfter.email)" -ForegroundColor White
        Write-Host "  Nome: $($userAfter.name)" -ForegroundColor White
        Write-Host "  Role: $($userAfter.role)" -ForegroundColor White
        Write-Host "  IsActive: $($userAfter.isActive)" -ForegroundColor Green
    } else {
        Write-Host "❌ TESTE FALHOU! Utilizador NÃO está ativo!" -ForegroundColor Red
        Write-Host "  IsActive: $($userAfter.isActive)" -ForegroundColor Red
        Write-Host "  Token consumido: $($tokenAfter.isConsumed)" -ForegroundColor Red
        exit 1
    }

    Write-Host "`n============================================`n" -ForegroundColor Cyan
}
catch {
    Write-Host "`n❌ ERRO NO TESTE: $_" -ForegroundColor Red
    exit 1
}

