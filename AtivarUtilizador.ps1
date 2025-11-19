# Script simples para ativar um utilizador existente
# Uso: .\AtivarUtilizador.ps1 -Token "seu-token-aqui"

param(
    [Parameter(Mandatory=$false)]
    [string]$Token = ""
)

$baseUrl = "http://localhost:5005"

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  ATIVAR UTILIZADOR" -ForegroundColor Cyan
Write-Host "================================================`n" -ForegroundColor Cyan

# Se não passou token, pedir
if ([string]::IsNullOrWhiteSpace($Token)) {
    Write-Host "Cole o TOKEN do link de ativação:" -ForegroundColor Yellow
    $Token = Read-Host
}

Write-Host "`n🔍 Verificando token..." -ForegroundColor Cyan

try {
    # 1. Verificar token
    $checkUrl = "$baseUrl/api/activate/check?token=$Token"
    $tokenInfo = Invoke-RestMethod -Uri $checkUrl -Method Get

    Write-Host "✅ Token encontrado!" -ForegroundColor Green
    Write-Host "   User: $($tokenInfo.userExternalId)" -ForegroundColor White
    Write-Host "   Válido: $($tokenInfo.isValid)" -ForegroundColor $(if ($tokenInfo.isValid) {"Green"} else {"Red"})
    Write-Host "   Expirado: $($tokenInfo.isExpired)" -ForegroundColor $(if ($tokenInfo.isExpired) {"Red"} else {"Green"})
    Write-Host "   Já usado: $($tokenInfo.isConsumed)" -ForegroundColor $(if ($tokenInfo.isConsumed) {"Yellow"} else {"Green"})

    if (-not $tokenInfo.isValid) {
        Write-Host "`n❌ Token inválido! Não pode ser usado." -ForegroundColor Red
        exit 1
    }

    # 2. Ativar
    Write-Host "`n🚀 Ativando utilizador..." -ForegroundColor Cyan

    $activateUrl = "$baseUrl/api/activate/direct"
    $body = @{ token = $Token } | ConvertTo-Json

    $result = Invoke-RestMethod -Uri $activateUrl -Method Post -ContentType "application/json" -Body $body

    if ($result.success) {
        Write-Host "`n✅✅✅ UTILIZADOR ATIVADO COM SUCESSO! ✅✅✅" -ForegroundColor Green
        Write-Host "`nDados do utilizador:" -ForegroundColor White
        Write-Host "  ExternalId: $($result.user.externalId)" -ForegroundColor White
        Write-Host "  Email: $($result.user.email)" -ForegroundColor White
        Write-Host "  Nome: $($result.user.name)" -ForegroundColor White
        Write-Host "  Role: $($result.user.role)" -ForegroundColor White
        Write-Host "  IsActive: $($result.user.isActive)" -ForegroundColor Green

        # 3. Verificar na BD
        Write-Host "`n🔍 Verificando na base de dados..." -ForegroundColor Cyan
        $userUrl = "$baseUrl/api/user/$($result.user.externalId)"
        $userCheck = Invoke-RestMethod -Uri $userUrl -Method Get

        Write-Host "✅ Confirmado na BD: IsActive = $($userCheck.isActive)" -ForegroundColor Green

        Write-Host "`n================================================" -ForegroundColor Cyan
        Write-Host "  SUCESSO TOTAL! Utilizador está ATIVO na BD!" -ForegroundColor Green
        Write-Host "================================================`n" -ForegroundColor Cyan
    }
    else {
        Write-Host "`n❌ FALHA na ativação!" -ForegroundColor Red
        Write-Host "Erro: $($result.error)" -ForegroundColor Red
        Write-Host "Mensagem: $($result.message)" -ForegroundColor Yellow
        exit 1
    }
}
catch {
    Write-Host "`n❌ ERRO: $_" -ForegroundColor Red

    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Detalhes: $responseBody" -ForegroundColor Yellow
    }

    exit 1
}

