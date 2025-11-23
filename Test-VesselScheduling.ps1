# Test-VesselScheduling.ps1
# Script para testar o servidor Prolog de vessel scheduling

Write-Host "=== Teste do Servidor Prolog - Vessel Scheduling ===" -ForegroundColor Cyan

# 1. Testar health endpoint
Write-Host "`n[1] Testando health endpoint..." -ForegroundColor Yellow
try {
    $healthResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/pp/health" -Method Get
    Write-Host "✓ Servidor está ativo" -ForegroundColor Green
    Write-Host "  Status: $($healthResponse.status)" -ForegroundColor Gray
    Write-Host "  Service: $($healthResponse.service)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Erro ao conectar ao servidor" -ForegroundColor Red
    Write-Host "  Certifique-se de que o servidor está a correr em http://localhost:5000" -ForegroundColor Red
    exit 1
}

# 2. Verificar se o payload existe
Write-Host "`n[2] Verificando payload de teste..." -ForegroundColor Yellow
$payloadPath = ".\Docs\SprintB\UserStories\US3.4.3\payload-small.json"
if (-not (Test-Path $payloadPath)) {
    Write-Host "✗ Ficheiro de payload não encontrado: $payloadPath" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Payload encontrado" -ForegroundColor Green

# 3. Validar JSON
Write-Host "`n[3] Validando JSON..." -ForegroundColor Yellow
try {
    $payload = Get-Content $payloadPath -Raw | ConvertFrom-Json
    Write-Host "✓ JSON válido" -ForegroundColor Green
    Write-Host "  Vessels: $($payload.vessels.Count)" -ForegroundColor Gray
    Write-Host "  Docks: $($payload.docks.Count)" -ForegroundColor Gray
    Write-Host "  Cranes: $($payload.cranes.Count)" -ForegroundColor Gray
    Write-Host "  Staff: $($payload.staff.Count)" -ForegroundColor Gray
    Write-Host "  Storage Areas: $($payload.storage_areas.Count)" -ForegroundColor Gray
} catch {
    Write-Host "✗ JSON inválido" -ForegroundColor Red
    Write-Host "  $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 4. Enviar pedido de scheduling
Write-Host "`n[4] Enviando pedido de scheduling..." -ForegroundColor Yellow
$body = Get-Content $payloadPath -Raw
try {
    $response = Invoke-RestMethod -Method Post `
        -Uri "http://localhost:5000/api/pp/vessel-scheduling" `
        -Body $body `
        -ContentType "application/json"

    Write-Host "✓ Scheduling completado com sucesso!" -ForegroundColor Green
    Write-Host "`n=== Resultado ===" -ForegroundColor Cyan
    Write-Host "Status: $($response.status)" -ForegroundColor $(if ($response.status -eq "Success") { "Green" } else { "Yellow" })
    Write-Host "Message: $($response.message)" -ForegroundColor Gray
    Write-Host "Is Feasible: $($response.is_feasible)" -ForegroundColor Gray
    Write-Host "Total Delay: $($response.total_delay) minutes" -ForegroundColor Gray
    Write-Host "Schedule Tasks: $($response.schedule.Count)" -ForegroundColor Gray

    if ($response.warnings -and $response.warnings.Count -gt 0) {
        Write-Host "`nWarnings:" -ForegroundColor Yellow
        foreach ($warning in $response.warnings) {
            Write-Host "  - $warning" -ForegroundColor Yellow
        }
    }

    if ($response.schedule -and $response.schedule.Count -gt 0) {
        Write-Host "`nSchedule:" -ForegroundColor Cyan
        foreach ($task in $response.schedule) {
            Write-Host "  Task $($task.task_id): Vessel $($task.vessel_id) | Dock $($task.dock_id) | Crane $($task.crane_id)" -ForegroundColor Gray
            Write-Host "    Start: $($task.start_time) | End: $($task.end_time)" -ForegroundColor DarkGray
            Write-Host "    Operation: $($task.operation_type) | Delay: $($task.delay_minutes) min" -ForegroundColor DarkGray
        }
    }

    # Guardar resultado
    $resultPath = ".\test-results\vessel-scheduling-result-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
    $response | ConvertTo-Json -Depth 10 | Out-File $resultPath
    Write-Host "`n✓ Resultado guardado em: $resultPath" -ForegroundColor Green

} catch {
    Write-Host "✗ Erro ao executar scheduling" -ForegroundColor Red
    Write-Host "  $($_.Exception.Message)" -ForegroundColor Red

    if ($_.Exception.Response) {
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $errorBody = $reader.ReadToEnd()
        Write-Host "`nDetalhes do erro:" -ForegroundColor Red
        Write-Host $errorBody -ForegroundColor Red
    }

    exit 1
}

Write-Host "`n=== Teste concluído ===" -ForegroundColor Cyan

