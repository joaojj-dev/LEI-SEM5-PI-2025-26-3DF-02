# Quick Test - US 3.2.6
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "US 3.2.6 - Quick Activation Flow Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$BaseUrl = "http://10.9.10.31:5005"
$TestEmail = "test.activation@example.com"

# Test 1: Backend Health
Write-Host "1. Testing backend health..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$BaseUrl/" -Method GET -TimeoutSec 5
    Write-Host "   SUCCESS: Backend is online" -ForegroundColor Green
    Write-Host "   Response: $response" -ForegroundColor Gray
} catch {
    Write-Host "   FAILED: $_" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 2: Create inactive user
Write-Host "2. Creating inactive user..." -ForegroundColor Yellow
$userId = Get-Random -Minimum 1000 -Maximum 9999
$userBody = @{
    externalId = ""
    email = $TestEmail
    name = "Test Activation User"
    role = "Viewer"
    isActive = $false
} | ConvertTo-Json

try {
    $createResponse = Invoke-RestMethod -Uri "$BaseUrl/api/user" -Method POST -Body $userBody -ContentType "application/json" -TimeoutSec 10
    $userId = $createResponse.userId
    Write-Host "   SUCCESS: User created with ID: $userId" -ForegroundColor Green
    Write-Host "   Email: $($createResponse.email)" -ForegroundColor Gray
    Write-Host "   IsActive: $($createResponse.isActive)" -ForegroundColor Gray
} catch {
    Write-Host "   FAILED: $_" -ForegroundColor Red
    Write-Host "   Note: User may already exist. Check manually." -ForegroundColor Yellow

    # Try to get existing user
    try {
        $users = Invoke-RestMethod -Uri "$BaseUrl/api/user" -Method GET -TimeoutSec 10
        $existingUser = $users | Where-Object { $_.email -eq $TestEmail } | Select-Object -First 1
        if ($existingUser) {
            $userId = $existingUser.userId
            Write-Host "   Found existing user with ID: $userId" -ForegroundColor Yellow
        } else {
            Write-Host "   Could not find or create user" -ForegroundColor Red
            exit 1
        }
    } catch {
        Write-Host "   Could not fetch users: $_" -ForegroundColor Red
        exit 1
    }
}
Write-Host ""

# Test 3: Generate activation link
Write-Host "3. Generating activation link..." -ForegroundColor Yellow
try {
    $linkResponse = Invoke-RestMethod -Uri "$BaseUrl/api/user/$userId/generate-activation-link" -Method POST -TimeoutSec 10
    $token = $linkResponse.token
    $link = $linkResponse.activationLink

    Write-Host "   SUCCESS: Activation link generated" -ForegroundColor Green
    Write-Host "   Token: $token" -ForegroundColor Gray
    Write-Host "   Expires: $($linkResponse.expiresAt)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "   ACTIVATION LINK:" -ForegroundColor Cyan
    Write-Host "   $link" -ForegroundColor White
} catch {
    Write-Host "   FAILED: $_" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 4: Check token status
Write-Host "4. Verifying token status..." -ForegroundColor Yellow
try {
    $tokenCheck = Invoke-RestMethod -Uri "$BaseUrl/api/activate/check?token=$token" -Method GET -TimeoutSec 10
    Write-Host "   SUCCESS: Token is valid" -ForegroundColor Green
    Write-Host "   Is Valid: $($tokenCheck.isValid)" -ForegroundColor Gray
    Write-Host "   Is Consumed: $($tokenCheck.isConsumed)" -ForegroundColor Gray
    Write-Host "   Is Expired: $($tokenCheck.isExpired)" -ForegroundColor Gray
} catch {
    Write-Host "   FAILED: $_" -ForegroundColor Red
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "NEXT STEPS - MANUAL TESTING" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Ensure user exists in Keycloak:" -ForegroundColor Yellow
Write-Host "   - Go to: http://10.9.10.31:8080/admin" -ForegroundColor Gray
Write-Host "   - Login: admin / admin" -ForegroundColor Gray
Write-Host "   - Realm: absantee" -ForegroundColor Gray
Write-Host "   - Users > Add User" -ForegroundColor Gray
Write-Host "   - Email: $TestEmail" -ForegroundColor Cyan
Write-Host "   - Set password in Credentials tab" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Open activation link in browser:" -ForegroundColor Yellow
Write-Host "   $link" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Login with Keycloak credentials" -ForegroundColor Yellow
Write-Host ""
Write-Host "4. Verify activation success!" -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Ask if user wants to test direct activation
$directTest = Read-Host "Do you want to test DIRECT activation (bypass OAuth)? (Y/N)"
if ($directTest -eq "Y" -or $directTest -eq "y") {
    Write-Host ""
    Write-Host "Testing direct activation..." -ForegroundColor Yellow

    $directBody = @{ token = $token } | ConvertTo-Json

    try {
        $directResult = Invoke-RestMethod -Uri "$BaseUrl/api/activate/direct" -Method POST -Body $directBody -ContentType "application/json" -TimeoutSec 10
        Write-Host "   SUCCESS: User activated!" -ForegroundColor Green
        Write-Host "   Message: $($directResult.message)" -ForegroundColor Gray
        Write-Host "   User: $($directResult.user | ConvertTo-Json)" -ForegroundColor Gray
    } catch {
        Write-Host "   FAILED: $_" -ForegroundColor Red
        Write-Host "   Error details: $($_.Exception.Response)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Test completed!" -ForegroundColor Cyan
Write-Host ""

