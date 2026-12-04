# Library Management System

A robust, enterprise-grade backend API for managing a library catalog, users, genres, books, and patron reviews, built with NestJS, Prisma ORM, and PostgreSQL.

---

## Tech Stack & Architecture

- **Backend Framework:** [NestJS](https://nestjs.com/) (Modular, enterprise TypeScript architecture)
- **ORM / Database Layer:** [Prisma ORM](https://www.prisma.io/)
- **Database:** PostgreSQL
- **Language / Runtime:** TypeScript / Node.js (v24.x LTS compatible)

---

## Project Structure & Exact File Paths

The backend application and data layer are located inside the `api/` directory:

```text
library-management-system/
├── client/                           # Vite + React frontend
│   ├── .env.example                  # Frontend environment template (VITE_API_URL=)
│   ├── src/
│   │   ├── components/               # Navbar, SearchBar, BookGrid, BookCard, ProtectedRoute
│   │   ├── context/                  # ReadingListContext (useReducer + localStorage)
│   │   ├── pages/                    # HomePage, BookDetail, LoginPage, RegisterPage, SpaceBookingPage
│   │   ├── App.jsx                   # Client routes and ReadingListProvider
│   │   └── main.jsx                  # React entry point with BrowserRouter
│   ├── package.json
│   └── vite.config.js
├── server/                           # NestJS + Prisma backend
│   ├── .env.example                  # Environment template with safe DATABASE_URL and JWT placeholders
│   ├── prisma/
│   │   ├── migrations/               # Committed PostgreSQL migrations
│   │   ├── schema.prisma             # Canonical Prisma schema (User, Role, Genre, Book, Review, Space, Booking, ReadingListItem)
│   │   └── seed.ts                   # Idempotent database seed script
│   ├── src/
│   │   ├── auth/                     # JWT authentication, guards, and RBAC roles decorators
│   │   ├── bookings/                 # Study space reservation endpoints
│   │   ├── books/                    # Books controller, service, DTOs (filtering, search, pagination)
│   │   ├── genres/                   # Genres controller, service, DTOs
│   │   ├── prisma/                   # Global NestJS module exporting PrismaService
│   │   ├── reading-list/             # Reading list merge and retrieval endpoints
│   │   ├── spaces/                   # Study spaces endpoints
│   │   ├── users/                    # User profile service and controller
│   │   ├── app.module.ts             # Root application module
│   │   └── main.ts                   # Application bootstrap entry point with CORS & ValidationPipe
│   ├── test/                         # Automated integration and seed verification tests
│   ├── package.json
│   └── tsconfig.json
├── docs/
│   └── postman_collection.json       # Comprehensive Postman collection covering all endpoints
├── postman/
│   └── library-management-system.postman_collection.json
└── README.md                         # Architecture, schema decisions, and setup instructions
```

### Key Requirement File Locations
| Requirement | Repository Path |
| :--- | :--- |
| **Prisma Schema** | [`api/prisma/schema.prisma`](api/prisma/schema.prisma) |
| **Seed Script** | [`api/prisma/seed.ts`](api/prisma/seed.ts) |
| **Prisma Service** | [`api/src/prisma/prisma.service.ts`](api/src/prisma/prisma.service.ts) |
| **Environment Example** | [`api/.env.example`](api/.env.example) |
| **Auth Module & Guards** | [`api/src/auth/`](api/src/auth/) |
| **Genres Module** | [`api/src/genres/`](api/src/genres/) |
| **Books Module** | [`api/src/books/`](api/src/books/) |
| **Postman Collection** | [`docs/postman_collection.json`](docs/postman_collection.json) |
| **Documentation & Decisions** | [`README.md`](README.md) |

---

## Schema Decisions

### Normalized Foreign Key vs. Embedded Genre Information

In this schema, `Book` references `Genre` through a dedicated foreign key (`genreId`) and an explicit Prisma relation (`@relation(fields: [genreId], references: [id], onDelete: Restrict)`), rather than embedding genre information directly as denormalized strings or arrays within the book record.

#### 1. Referential Integrity & Data Consistency
Embedding genres as free-form strings within individual book records inevitably leads to categorization drift, typos (e.g., `"Sci-Fi"`, `"Sci Fi"`, `"Science-Fiction"`), and fragmented query results. By isolating genres into an independent `Genre` entity with a unique `name` constraint:
- Every book is strictly associated with a validated, canonical genre record.
- Foreign key constraints prevent invalid or dangling categorization.
- Setting `onDelete: Restrict` prevents accidental deletion of a genre that currently houses catalog books, safeguarding the integrity of library indexing.

#### 2. Normalization & Single Source of Truth
Following Third Normal Form (3NF), metadata describing a genre (such as its display name, descriptive synopsis, shelf code, or Dewey Decimal range) belongs strictly to the `Genre` table. If the taxonomy of a genre needs updating (for instance, rebranding `"Technology & Computer Science"` to `"Computer Science & Engineering"`), a single row update immediately propagates across the entire catalog without requiring massive batch updates across millions of book records.

#### 3. Maintainability & Query Performance
A normalized relation enables bi-directional queries:
- Querying a book and eagerly loading its genre via `include: { genre: true }`.
- Aggregating or filtering all books belonging to a specific genre using indexed foreign keys (`@@index([genreId])`).
- Calculating catalog analytics, such as the total count of available copies per genre, with high-performance database-native joins and group-by queries.

---

### Prisma Relational Modeling vs. Document Database Modeling

| Aspect | Relational Modeling (PostgreSQL + Prisma) | Document Database Modeling (e.g., MongoDB / DocumentDB) |
| :--- | :--- | :--- |
| **Data Integrity & Enforcement** | Strictly enforced at the database engine level via constraints (`UNIQUE`, foreign keys, check constraints, enum validation). | Application-level validation (e.g., Mongoose schemas). The database itself does not guarantee foreign-key referential integrity across collections. |
| **Handling Taxonomy / Categories** | Category is a standalone entity; books maintain a relational reference. Zero data duplication. | Often embeds genre as an array of strings or subdocuments. Renaming a category requires updating every document containing that string. |
| **Junctions & M:N / 1:N Relationships** | Natural declarative joins and composite constraints (e.g., `Review` with `@@unique([bookId, userId])` to prevent duplicate reviews). | Requires either embedding arrays of reviews (which can hit document size limits) or manual multi-collection referencing without DB-level cascading. |
| **Transaction & ACID Guarantees** | Full ACID guarantees across all tables and operations. | Multi-document transactions exist but carry performance and operational complexity. |
| **Schema Evolution** | Declarative, versioned migrations (`prisma migrate deploy`) track every structural mutation in code. | Schemaless / polymorphic by nature; legacy documents can exist alongside newer schemas without automatic schema backfills. |

---

## Data Models Overview

```mermaid
erDiagram
    USER ||--o{ REVIEW : writes
    BOOK ||--o{ REVIEW : receives
    GENRE ||--o{ BOOK : categorizes

    USER {
        string id PK
        string email UK
        string name
        string password
        enum role "PATRON | LIBRARIAN"
        datetime createdAt
        datetime updatedAt
    }

    GENRE {
        string id PK
        string name UK
        string slug UK
        string description
        datetime createdAt
        datetime updatedAt
    }

    BOOK {
        string id PK
        string title
        string isbn UK
        string author
        string description
        string summary
        int publishedYear
        string coverImage
        int totalCopies
        int availableCopies
        string genreId FK
        datetime createdAt
        datetime updatedAt
    }

    REVIEW {
        string id PK
        int rating "1 - 5"
        string comment
        string bookId FK
        string userId FK
        datetime createdAt
        datetime updatedAt
    }
```

- **`Role`**: Enum with `PATRON` and `LIBRARIAN`.
- **`User`**: Tracks patron and staff accounts with unique email and password hash.
- **`Genre`**: Canonical classification taxonomy with unique name and slug.
- **`Book`**: Catalog items with ISBN-13 uniqueness, description, cover image, total and available copies, and indexed `genreId` and `title`.
- **`Review` (Stretch Goal)**: Patron feedback and rating (1–5) with composite uniqueness `[bookId, userId]` ensuring one review per user per book.

---

## Getting Started

### 1. Prerequisites
- Node.js `v20.x` or `v24.x`
- npm `v10.x` or `v11.x`
- PostgreSQL instance (local or hosted)

### Running the Backend (`/server`)

1. Install dependencies and configure environment variables:
```bash
cd server
npm install
cp .env.example .env
```
Update `server/.env` with your PostgreSQL `DATABASE_URL` and `JWT_SECRET`.

2. Apply Prisma migrations, generate the client, and seed sample data:
```bash
npx prisma migrate deploy
npx prisma generate
npm run prisma:seed
```

3. Start the NestJS server:
```bash
npm run dev
```

### Running the Frontend (`/client`)

1. Install dependencies and configure environment variables:
```bash
cd client
npm install
cp .env.example .env
```
Set `VITE_API_URL=http://localhost:3000` in `client/.env`.

2. Start the Vite development server:
```bash
npm run dev
```

---

## API Endpoints Reference

### Authentication (`/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Registers a new patron (`Role.PATRON`). Passwords hashed with bcrypt. |
| `POST` | `/auth/login` | Public | Authenticates credentials and returns a signed JWT access token. |

### Users (`/users`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/users/profile` | Authenticated | Returns profile of authenticated user. |

### Genres (`/genres`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/genres` | Public | Returns all genres ordered by name. |
| `GET` | `/genres/:id` | Public | Returns a specific genre by ID. |
| `POST` | `/genres` | Public | Creates a new genre with unique name and slug. |
| `PATCH` | `/genres/:id` | Public | Updates genre attributes. |
| `DELETE` | `/genres/:id` | Public | Deletes a genre (prevented if books are associated). |

### Books (`/books`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/books` | Public | Returns paginated books. Supports `genreId`, `search`, `page`, and `limit` query parameters. |
| `GET` | `/books/:id` | Public | Returns a book with genre and reviews. |
| `POST` | `/books` | `LIBRARIAN` | Creates a new book. Protected by `JwtAuthGuard` and `RolesGuard`. |
| `PATCH` | `/books/:id` | `LIBRARIAN` | Updates a book. Protected by `JwtAuthGuard` and `RolesGuard`. |
| `DELETE` | `/books/:id` | `LIBRARIAN` | Deletes a book. Protected by `JwtAuthGuard` and `RolesGuard`. |

---

## Postman Collection
A complete and runnable Postman collection is available at [`docs/postman_collection.json`](docs/postman_collection.json). It includes requests for all endpoints, query parameters, authentication headers, and automatic JWT token capturing.
