#!/usr/bin/env bash
# Script para executar migrations no servidor
# Uso: ./run-migrations.sh

set -euo pipefail

echo "Executando migrations EF..."
# Executa o comando de migrations usando docker-compose
# Ajusta os paths caso os projectos estejam noutro local

docker-compose run --rm backend \
  dotnet ef database update -p DataModel/DataModel.csproj -s WebApi/WebApi.csproj

echo "Migrations concluídas."
