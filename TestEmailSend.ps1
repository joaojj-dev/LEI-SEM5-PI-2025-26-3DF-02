# Script de teste rápido para envio de email de ativação
# US 3.2.6 - User Activation via Email

Write-Host "🧪 TESTE DE ENVIO DE EMAIL - US 3.2.6" -ForegroundColor Cyan
Write-Host "=" * 60

# Gerar dados aleatórios
$randomId = Get-Random -Minimum 1000 -Maximum 9999
$testEmail = "test${randomId}@example.com"
$testExternalId = "test-${randomId}"
$testName = "Test User ${randomId}"

Write-Host "`n📋 Criando utilizador de teste..."
Write-Host "   📧 Email: $testEmail"
Write-Host "   🆔 ExternalId: $testExternalId"
Write-Host "   👤 Nome: $testName"
Write-Host ""

# Criar o utilizador
$body = @{
    externalId = $testExternalId
    email = $testEmail
    name = $testName
    role = "Viewer"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:5005/api/user" `
        -Method POST `
        -Body $body `
        -ContentType "application/json" `
        -ErrorAction Stop

    Write-Host "✅ Utilizador criado com sucesso!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📊 RESULTADO:" -ForegroundColor Yellow
    Write-Host "   🆔 User ID: $($response.user.userId)"
    Write-Host "   📧 Email: $($response.user.email)"
    Write-Host "   👤 Nome: $($response.user.name)"
    Write-Host "   🔐 Role: $($response.user.role)"
    Write-Host "   ✅ IsActive: $($response.user.isActive)"
    Write-Host ""

    if ($response.activationEmailSent) {
        Write-Host "✅ EMAIL ENVIADO COM SUCESSO!" -ForegroundColor Green
        Write-Host "   📬 Verifica a caixa de entrada: portmanagement02@gmail.com"
    } else {
        Write-Host "❌ FALHA NO ENVIO DO EMAIL" -ForegroundColor Red
        Write-Host "   💡 Mensagem: $($response.message)"
    }

    Write-Host ""
    Write-Host "🔗 Link de Ativação:" -ForegroundColor Cyan
    Write-Host "   $($response.activationLink)"
    Write-Host ""
    Write-Host "🎟️  Token:" -ForegroundColor Cyan
    Write-Host "   $(($response.activationLink -split 'token=')[1])"

} catch {
    Write-Host "❌ ERRO ao criar utilizador!" -ForegroundColor Red
    Write-Host "   $($_.Exception.Message)"

    if ($_.ErrorDetails) {
        Write-Host "`n📋 Detalhes do erro:"
        Write-Host $_.ErrorDetails.Message
    }
}

Write-Host "`n" + ("=" * 60)
Write-Host "🔍 VERIFICAR:"
Write-Host "   1. Caixa de entrada Gmail: portmanagement02@gmail.com"
Write-Host "   2. Logs do WebApi no terminal"
Write-Host "   3. Base de dados SQLite (utilizador deve estar INATIVO)"
Write-Host ("=" * 60)

