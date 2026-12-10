# SpringMart Backend

REST API for the SpringMart catalog built with **Java 21**, **Spring Boot 3.4.5**, **Spring Data JPA**, and **H2**.

---

## Architecture

```text
HTTP Request ──> ProductController ──> ProductService ──> ProductRepository ──> H2
```

- **Controller (`ProductController`)**: REST endpoints under `/api`, `@Valid` checks on `POST` and `PUT`, and cached image streaming (`Cache-Control: public, max-age=86400`).
- **Service (`ProductService`)**: Maps `ProductRequest` to `Product`, preserves existing fields/images on update, and throws `ResourceNotFoundException` when items are missing.
- **Repository (`ProductRepository`)**: Uses constructor projections (`ProductResponse`, `ProductImageData`, `ProductSeedState`) so image LOB bytes are only loaded for `/api/products/image/{id}`.
- **Error & CORS Config**: `GlobalExceptionHandler` returns consistent JSON `{"message": ...}` errors; `CorsConfig` reads `app.cors.allowed-origins` per profile.
- **Seeding (`DataLoader`)**: Seeds 9 demo products on an empty database and skips reading image files/LOBs when already synced.

---

## Commands (from `springmart-backend/`)

```powershell
# Run locally (Windows; use ./mvnw on macOS/Linux)
.\mvnw.cmd spring-boot:run

# Run tests
.\mvnw.cmd test

# Package JAR
.\mvnw.cmd clean package -DskipTests
```

---

## Docker (from repository root)

```bash
docker compose up --build
```

Persists H2 data at `./springmart-backend/data` -> `/app/data` using the `docker` profile.

---

## Profiles

- **Default (`application.properties`)**: H2 file DB at `./data/springmartdb`, H2 console at `/h2-console`, allows `http://localhost:3000` and `http://127.0.0.1:3000`.
- **Docker (`application-docker.properties`)**: H2 file DB at `/app/data/springmartdb`, SQL logging enabled.
- **Production (`application-production.properties`)**: H2 console disabled, binds `${PORT:8080}`, restricts CORS via `CORS_ALLOWED_ORIGINS` (defaults to Netlify origins).
