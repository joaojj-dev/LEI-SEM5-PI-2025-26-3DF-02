# .NET 8 multi-stage build for OEM Backend (Operations & Execution Management)
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy project for restore
COPY OEM.Backend/OEM.Backend.csproj ./OEM.Backend/

# Restore dependencies
RUN dotnet restore "OEM.Backend/OEM.Backend.csproj"

# Copy all source
COPY . .

# Publish
FROM build AS publish
RUN dotnet publish "OEM.Backend/OEM.Backend.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime image
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 80
EXPOSE 443

COPY --from=publish /app/publish .

ENTRYPOINT ["dotnet", "OEM.Backend.dll"]
