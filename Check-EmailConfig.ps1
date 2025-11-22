# PowerShell script to verify Email configuration before deployment
# Run this locally on Windows before pushing to server

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Checking Email Configuration" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env file exists
if (Test-Path ".env") {
    Write-Host "[OK] .env file found" -ForegroundColor Green

    # Read .env and check for Email variables
    $envContent = Get-Content ".env" -Raw

    $requiredVars = @(
        "EMAIL_SMTP_HOST",
        "EMAIL_SMTP_PORT",
        "EMAIL_SMTP_USER",
        "EMAIL_SMTP_PASSWORD",
        "EMAIL_FROM_EMAIL",
        "FRONTEND_URL"
    )

    $missingVars = @()
    $foundVars = @()

    foreach ($var in $requiredVars) {
        if ($envContent -match "^$var=") {
            $foundVars += $var
            Write-Host "  [OK] $var" -ForegroundColor Green
        } else {
            $missingVars += $var
            Write-Host "  [MISSING] $var" -ForegroundColor Red
        }
    }

    Write-Host ""

    if ($missingVars.Count -gt 0) {
        Write-Host "[WARNING] Missing $($missingVars.Count) required variable(s)" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Add these to your .env file:" -ForegroundColor Yellow
        Write-Host "EMAIL_SMTP_HOST=smtp.gmail.com"
        Write-Host "EMAIL_SMTP_PORT=587"
        Write-Host "EMAIL_SMTP_USER=portmanagement02@gmail.com"
        Write-Host "EMAIL_SMTP_PASSWORD=miqw hqye uprl khcp"
        Write-Host "EMAIL_FROM_EMAIL=portmanagement02@gmail.com"
        Write-Host "EMAIL_FROM_NAME=Port Management"
        Write-Host "FRONTEND_URL=http://localhost:4200"
    } else {
        Write-Host "[OK] All required Email variables are configured!" -ForegroundColor Green
    }

} else {
    Write-Host "[ERROR] .env file not found!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Create a .env file with:" -ForegroundColor Yellow
    Write-Host "EMAIL_SMTP_HOST=smtp.gmail.com"
    Write-Host "EMAIL_SMTP_PORT=587"
    Write-Host "EMAIL_SMTP_USER=portmanagement02@gmail.com"
    Write-Host "EMAIL_SMTP_PASSWORD=miqw hqye uprl khcp"
    Write-Host "EMAIL_FROM_EMAIL=portmanagement02@gmail.com"
    Write-Host "EMAIL_FROM_NAME=Port Management"
    Write-Host "FRONTEND_URL=http://localhost:4200"
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Docker Compose Files Check" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check docker-compose.yml
if (Test-Path "docker-compose.yml") {
    $composeContent = Get-Content "docker-compose.yml" -Raw
    if ($composeContent -match "Email__SmtpHost") {
        Write-Host "[OK] docker-compose.yml has Email configuration" -ForegroundColor Green
    } else {
        Write-Host "[ERROR] docker-compose.yml missing Email configuration" -ForegroundColor Red
    }
} else {
    Write-Host "[ERROR] docker-compose.yml not found" -ForegroundColor Red
}

# Check docker-compose.prod.yml
if (Test-Path "docker-compose.prod.yml") {
    $composeProdContent = Get-Content "docker-compose.prod.yml" -Raw
    if ($composeProdContent -match "Email__SmtpHost") {
        Write-Host "[OK] docker-compose.prod.yml has Email configuration" -ForegroundColor Green
    } else {
        Write-Host "[ERROR] docker-compose.prod.yml missing Email configuration" -ForegroundColor Red
    }
} else {
    Write-Host "[ERROR] docker-compose.prod.yml not found" -ForegroundColor Red
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Docker Container Check" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
try {
    $dockerRunning = docker ps 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Docker is running" -ForegroundColor Green

        # Check if backend container exists
        if (docker ps --format "{{.Names}}" | Select-String -Pattern "absantee-backend") {
            Write-Host "[OK] Backend container is running" -ForegroundColor Green

            Write-Host ""
            Write-Host "Checking Email environment variables in container..." -ForegroundColor Cyan
            $emailVars = docker exec absantee-backend printenv | Select-String -Pattern "^Email__"

            if ($emailVars) {
                Write-Host ""
                foreach ($var in $emailVars) {
                    $key = ($var -split "=")[0]
                    if ($key -eq "Email__SmtpPassword") {
                        Write-Host "  $key = ***masked***" -ForegroundColor Green
                    } else {
                        Write-Host "  $var" -ForegroundColor Green
                    }
                }
            } else {
                Write-Host "  [WARNING] No Email variables found in container" -ForegroundColor Yellow
                Write-Host "  Restart container after updating .env:" -ForegroundColor Yellow
                Write-Host "  docker compose restart backend" -ForegroundColor White
            }
        } else {
            Write-Host "[WARNING] Backend container not running" -ForegroundColor Yellow
            Write-Host "  Start with: docker compose up -d" -ForegroundColor White
        }
    }
} catch {
    Write-Host "[WARNING] Docker is not running or not accessible" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Before deploying to server (10.9.10.31):" -ForegroundColor White
Write-Host "1. Ensure all checks above pass" -ForegroundColor White
Write-Host "2. Commit changes" -ForegroundColor White
Write-Host "3. Push to repository: git push origin main" -ForegroundColor White
Write-Host "4. On server: pull, update .env, and rebuild containers" -ForegroundColor White
Write-Host ""
Write-Host "For detailed deployment instructions, see:" -ForegroundColor Cyan
Write-Host "  COMMIT-EMAIL-FIX.md" -ForegroundColor White
Write-Host "  DEPLOYMENT-EMAIL-CONFIG.md" -ForegroundColor White
Write-Host ""

