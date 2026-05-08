# ── Stage 1: Build Angular ─────────────────────────────────────────────────────
FROM node:22-alpine AS ng-build
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build -- --configuration production --output-path /app/dist

# ── Stage 2: Build .NET ────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS dotnet-build
WORKDIR /source

COPY backend/PdfGenerator.slnx .
COPY backend/src/PdfGenerator.Api/PdfGenerator.Api.csproj src/PdfGenerator.Api/
RUN dotnet restore src/PdfGenerator.Api/PdfGenerator.Api.csproj

# Place Angular output into wwwroot before publish
COPY --from=ng-build /app/dist/ src/PdfGenerator.Api/wwwroot/

COPY backend/src/ src/
RUN dotnet publish src/PdfGenerator.Api/PdfGenerator.Api.csproj \
    -c Release -o /app/publish --no-restore \
    -p:SkipAngularBuild=true

# ── Stage 3: Runtime ──────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# QuestPDF/SkiaSharp requires font libs on Debian-based Linux
RUN apt-get update && apt-get install -y --no-install-recommends \
    libfontconfig1 \
    libfreetype6 \
    && rm -rf /var/lib/apt/lists/*

COPY --from=dotnet-build /app/publish .

ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "PdfGenerator.Api.dll"]
