#!/bin/bash

# Script to verify Email configuration in Docker container
# Run this on the server to check if Email variables are properly configured

echo "================================================"
echo "🔍 Checking Email Configuration in Backend Container"
echo "================================================"
echo ""

# Check if container is running
if ! docker ps | grep -q "absantee-backend"; then
    echo "❌ Backend container is not running!"
    echo "Start it with: docker compose -f docker-compose.prod.yml up -d"
    exit 1
fi

echo "✅ Backend container is running"
echo ""

# Check environment variables inside container
echo "📋 Email Environment Variables:"
echo "================================"

docker exec absantee-backend printenv | grep -E "^Email__" | while read -r line; do
    key=$(echo "$line" | cut -d= -f1)
    value=$(echo "$line" | cut -d= -f2-)

    # Mask password
    if [[ "$key" == "Email__SmtpPassword" ]]; then
        echo "  $key = ***masked***"
    else
        echo "  $key = $value"
    fi
done

# Check if any Email variables are set
email_count=$(docker exec absantee-backend printenv | grep -c "^Email__" || true)

echo ""
if [ "$email_count" -eq 0 ]; then
    echo "❌ No Email configuration found in container!"
    echo ""
    echo "To fix this:"
    echo "1. Edit .env file and add Email configuration:"
    echo "   EMAIL_SMTP_HOST=smtp.gmail.com"
    echo "   EMAIL_SMTP_PORT=587"
    echo "   EMAIL_SMTP_USER=portmanagement02@gmail.com"
    echo "   EMAIL_SMTP_PASSWORD=miqw hqye uprl khcp"
    echo "   EMAIL_FROM_EMAIL=portmanagement02@gmail.com"
    echo "   EMAIL_FROM_NAME=Port Management"
    echo ""
    echo "2. Restart the backend container:"
    echo "   docker compose -f docker-compose.prod.yml restart backend"
else
    echo "✅ Found $email_count Email configuration variable(s)"

    # Check required variables
    required_vars=("Email__SmtpHost" "Email__SmtpUser" "Email__SmtpPassword" "Email__FromEmail")
    missing_vars=()

    for var in "${required_vars[@]}"; do
        if ! docker exec absantee-backend printenv | grep -q "^$var="; then
            missing_vars+=("$var")
        fi
    done

    if [ ${#missing_vars[@]} -gt 0 ]; then
        echo ""
        echo "⚠️ Missing required variables:"
        for var in "${missing_vars[@]}"; do
            echo "   - $var"
        done
    else
        echo "✅ All required Email variables are configured"
    fi
fi

echo ""
echo "================================================"
echo "📊 Recent Backend Logs (Email related):"
echo "================================================"
docker logs absantee-backend --tail 50 2>&1 | grep -i "email\|smtp\|activation" || echo "No email-related logs found"

echo ""
echo "================================================"
echo "💡 Tips:"
echo "================================================"
echo "- To view live logs: docker logs absantee-backend -f"
echo "- To test email: Create a user via Swagger UI at http://10.9.10.31:5005/swagger"
echo "- Frontend activation URL should be: http://10.9.10.31:4200"

