# Dockerfile para Backend API (.NET 8)
# Multi-stage build para otimizar tamanho da imagem

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copiar ficheiros de projeto para restore de dependências
COPY ["WebApi/WebApi.csproj", "WebApi/"]
COPY ["Application/Application.csproj", "Application/"]
COPY ["Domain/Domain.csproj", "Domain/"]
COPY ["DataModel/DataModel.csproj", "DataModel/"]

# Restaurar dependências
RUN dotnet restore "WebApi/WebApi.csproj"

# Copiar todo o código fonte
COPY . .

# Build da aplicação
WORKDIR "/src/WebApi"
RUN dotnet build "WebApi.csproj" -c Release -o /app/build

# Publicar aplicação
FROM build AS publish
RUN dotnet publish "WebApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Imagem runtime final (mais leve)
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

# Copiar ficheiros publicados
COPY --from=publish /app/publish .

# Criar utilizador não-root para segurança
RUN addgroup --system --gid 1000 appuser && \
    adduser --system --uid 1000 --ingroup appuser appuser && \
    chown -R appuser:appuser /app

USER appuser

EXPOSE 80
EXPOSE 443

ENTRYPOINT ["dotnet", "WebApi.dll"]

