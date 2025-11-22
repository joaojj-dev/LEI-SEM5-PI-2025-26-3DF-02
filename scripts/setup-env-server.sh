#!/bin/bash

# Script to verify and setup .env file on the server
# Run this after git pull to ensure all required variables are configured

echo "================================================"
echo "🔧 Checking .env Configuration"
echo "================================================"
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "❌ .env file not found!"
    echo ""
    echo "Creating .env file from template..."

    cat > .env <<'EOF'
# Production Environment Configuration

# PostgreSQL Configuration
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=absantee_production

# Keycloak Configuration
KEYCLOAK_ADMIN=admin
KEYCLOAK_ADMIN_PASSWORD=admin
KEYCLOAK_URL=http://10.9.10.31:8080

# Docker Hub
DOCKERHUB_USER=joaomilhomens

# Image Tags
BACKEND_TAG=latest
FRONTEND_TAG=latest
PLANNING_TAG=latest

# Email Configuration (Gmail SMTP)
EMAIL_SMTP_HOST=smtp.gmail.com
EMAIL_SMTP_PORT=587
EMAIL_SMTP_USER=portmanagement02@gmail.com
EMAIL_SMTP_PASSWORD=miqw hqye uprl khcp
EMAIL_FROM_EMAIL=portmanagement02@gmail.com
EMAIL_FROM_NAME=Port Management

# Frontend URL (for activation links)
FRONTEND_URL=http://10.9.10.31:4200
EOF

    echo "✅ .env file created with all required configuration"
    echo ""
else
    echo "✅ .env file exists"
    echo ""
fi

# Check for required Email variables
echo "Checking Email configuration..."
echo ""

required_vars=(
    "EMAIL_SMTP_HOST"
    "EMAIL_SMTP_PORT"
    "EMAIL_SMTP_USER"
    "EMAIL_SMTP_PASSWORD"
    "EMAIL_FROM_EMAIL"
    "FRONTEND_URL"
)

missing_vars=()
for var in "${required_vars[@]}"; do
    if ! grep -q "^${var}=" .env; then
        missing_vars+=("$var")
    fi
done

if [ ${#missing_vars[@]} -gt 0 ]; then
    echo "⚠️ Missing required Email variables:"
    for var in "${missing_vars[@]}"; do
        echo "  - $var"
    done
    echo ""
    echo "Adding missing variables to .env..."
    echo ""

    # Backup existing .env
    cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
    echo "📋 Backup created: .env.backup.$(date +%Y%m%d_%H%M%S)"
    echo ""

    # Add missing variables
    for var in "${missing_vars[@]}"; do
        case $var in
            EMAIL_SMTP_HOST)
                echo "EMAIL_SMTP_HOST=smtp.gmail.com" >> .env
                ;;
            EMAIL_SMTP_PORT)
                echo "EMAIL_SMTP_PORT=587" >> .env
                ;;
            EMAIL_SMTP_USER)
                echo "EMAIL_SMTP_USER=portmanagement02@gmail.com" >> .env
                ;;
            EMAIL_SMTP_PASSWORD)
                echo "EMAIL_SMTP_PASSWORD=miqw hqye uprl khcp" >> .env
                ;;
            EMAIL_FROM_EMAIL)
                echo "EMAIL_FROM_EMAIL=portmanagement02@gmail.com" >> .env
                ;;
            EMAIL_FROM_NAME)
                echo "EMAIL_FROM_NAME=Port Management" >> .env
                ;;
            FRONTEND_URL)
                echo "FRONTEND_URL=http://10.9.10.31:4200" >> .env
                ;;
        esac
    done

    echo "✅ Missing variables added to .env"
    echo ""
else
    echo "✅ All required Email variables are present"
    echo ""
fi

# Display current Email configuration (masked password)
echo "================================================"
echo "📋 Current Email Configuration in .env:"
echo "================================================"
grep "^EMAIL_" .env | while read -r line; do
    key=$(echo "$line" | cut -d= -f1)
    value=$(echo "$line" | cut -d= -f2-)

    if [[ "$key" == "EMAIL_SMTP_PASSWORD" ]]; then
        echo "  $key=***masked***"
    else
        echo "  $key=$value"
    fi
done

grep "^FRONTEND_URL" .env || echo "  FRONTEND_URL=NOT SET"

echo ""
echo "================================================"
echo "✅ .env configuration check complete!"
echo "================================================"
echo ""
echo "Next steps:"
echo "1. Review the configuration above"
echo "2. Run: docker compose -f docker-compose.prod.yml down"
echo "3. Run: docker compose -f docker-compose.prod.yml up -d --build"
echo "4. Run: ./scripts/check-email-config.sh (to verify)"
echo ""

