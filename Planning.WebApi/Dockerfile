# Usa a imagem oficial do .NET 8 SDK para build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copia o ficheiro do projeto
COPY Planning.WebApi/Planning.WebApi.csproj ./Planning.WebApi/

# Restaura as dependências
RUN dotnet restore "Planning.WebApi/Planning.WebApi.csproj"

# Copia apenas o conteúdo da pasta Planning.WebApi
COPY Planning.WebApi/. ./Planning.WebApi/

# Compila a aplicação
WORKDIR "/src/Planning.WebApi"
RUN dotnet build "Planning.WebApi.csproj" -c Release -o /app/build

# Publica a aplicação
FROM build AS publish
RUN dotnet publish "Planning.WebApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Usa a imagem oficial do .NET 8 runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 80
EXPOSE 443

# Copia os ficheiros publicados
COPY --from=publish /app/publish .

# Define o ponto de entrada
ENTRYPOINT ["dotnet", "Planning.WebApi.dll"]
