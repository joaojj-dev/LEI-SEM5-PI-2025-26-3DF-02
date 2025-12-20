# Dockerfile para Backend API (.NET 8)
# Multi-stage build para otimizar tamanho da imagem

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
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


# Publicar aplicação
FROM build AS publish
RUN dotnet publish "WebApi/WebApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Imagem runtime final (mais leve)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

# Copiar ficheiros publicados
COPY --chown=app:app --from=publish /app/publish .

# Usar utilizador não-root 'app' (padrão em .NET 8+)
USER app

EXPOSE 80
EXPOSE 443

ENTRYPOINT ["dotnet", "WebApi.dll"]

