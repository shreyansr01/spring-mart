# SpringMart

> Full-stack product catalog built with Spring Boot and React. Features CRUD management, multi-field search, pagination, and cached image streaming.

[![Live Demo](https://img.shields.io/badge/Live_Demo-springmart.netlify.app-00ad9f?style=flat-square)](https://springmart.netlify.app/)

---

### Screenshots

| Home | Products | Add Product |
| :---: | :---: | :---: |
| ![Home Page](public/home_page.png) | ![Product Catalog](public/product_page.png) | ![Add Product](public/add_page.png) |

---

## Features

- **Product Management**: Add, edit, and delete products with client/server validation and image preservation.
- **Multi-Field Search**: Case-insensitive search across name, description, category, and brand.
- **On-Demand Image Streaming**: Stores images in H2 and streams bytes only from `/api/products/image/{id}` with cache headers, keeping list and search payloads lightweight.
- **Pagination & Filtering**: Server-side pagination (`page`, `size`) and client-side category filtering.
- **Auto-Seeding**: Seeds 9 sample products on first boot and skips loading image blobs on synced restarts.

---

## Tech Stack

- **Backend**: Java 21, Spring Boot 3, Spring Data JPA, H2 (file-based), Maven (`springmart-backend/`)
- **Frontend**: React 19, React Router 7, Sass Modules (`springmart-frontend/`)
- **Deployment**: Docker (root `Dockerfile`), Render, Netlify

---

## Architecture

```text
React UI ──> ProductController ──> ProductService ──> ProductRepository ──> H2 Database
```

- **Controller** (`ProductController`): REST endpoints, `@Valid` DTO validation, image streaming (`Cache-Control`), and global exception mapping.
- **Service** (`ProductService`): DTO mapping, partial updates, image preservation, and 404/400 checks.
- **Repository** (`ProductRepository`): Constructor projections (`ProductResponse`, `ProductImageData`) so binary image bytes are never fetched for catalog lists or search.

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Paginated products (`page`, `size`) |
| `GET` | `/api/products/{id}` | Product details by ID |
| `GET` | `/api/products/search` | Search products by `keyword` |
| `GET` | `/api/products/image/{id}` | Stream product image bytes |
| `POST` | `/api/products` | Create product (`multipart/form-data`) |
| `PUT` | `/api/products/{id}` | Update product (`multipart/form-data`) |
| `DELETE` | `/api/products/{id}` | Delete product by ID |

---

## Getting Started

**Prerequisites:** Java 21+, Node.js 20+, or Docker.

### Option 1: Docker (Backend)

```bash
docker compose up --build
```

### Option 2: Local Setup

**Backend** (`http://localhost:8080`, H2 Console at `/h2-console`):
```bash
cd springmart-backend
.\mvnw.cmd spring-boot:run   # macOS/Linux: ./mvnw spring-boot:run
```

**Frontend** (`http://localhost:3000`):
```bash
cd springmart-frontend
npm install
npm start
```

---

## Deployment

- **Frontend**: [springmart.netlify.app](https://springmart.netlify.app/)
- **Backend**: [springmart-backend.onrender.com](https://springmart-backend.onrender.com/api/)

---

**Shreyan Sardar** — [Portfolio](https://shreyansr.vercel.app/) · [GitHub](https://github.com/shreyansr01) · [LinkedIn](https://www.linkedin.com/in/shreyansardar/)
