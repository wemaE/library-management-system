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
├── api/
│   ├── .env.example                  # Environment template with safe DATABASE_URL placeholder
│   ├── prisma/
│   │   ├── migrations/               # Committed PostgreSQL migrations
│   │   │   └── 20261112000000_init/
│   │   │       └── migration.sql     # Initial DDL migration
│   │   ├── schema.prisma             # Canonical Prisma schema (User, Role, Genre, Book, Review)
│   │   └── seed.ts                   # Idempotent database seed script
│   ├── src/
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts      # Global NestJS module exporting PrismaService
│   │   │   ├── prisma.service.ts     # PrismaClient lifecycle service (connect/disconnect)
│   │   │   └── prisma.service.spec.ts# Unit tests for PrismaService
│   │   ├── app.module.ts             # Root application module
│   │   └── main.ts                   # Application bootstrap entry point
│   ├── test/
│   │   └── seed-data.spec.ts         # Automated verification tests for seed data
│   ├── package.json
│   └── tsconfig.json
└── README.md                         # Architecture, schema decisions, and setup instructions
```

### Key Requirement File Locations
| Requirement | Repository Path |
| :--- | :--- |
| **Prisma Schema** | [`api/prisma/schema.prisma`](api/prisma/schema.prisma) |
| **Seed Script** | [`api/prisma/seed.ts`](api/prisma/seed.ts) |
| **Prisma Service** | [`api/src/prisma/prisma.service.ts`](api/src/prisma/prisma.service.ts) |
| **Environment Example** | [`api/.env.example`](api/.env.example) |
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

### 2. Installation
Navigate to the `api` directory and install dependencies:
```bash
cd api
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Update `DATABASE_URL` with your PostgreSQL connection string:
```env
DATABASE_URL="postgresql://<USER>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>?schema=public&sslmode=require"
```

### 4. Database Migrations
Generate Prisma client and apply migrations:
```bash
# Generate Prisma Client
npm run prisma:generate

# Apply migrations to development / hosted database (non-destructive)
npm run prisma:migrate:deploy
```

### 5. Idempotent Database Seeding
Seed the database with 4 genres, 16 books (ISBN-13 compliant), sample users, and validated reviews:
```bash
npm run prisma:seed
```

### 6. Build & Run Application
```bash
# Build the NestJS application
npm run build

# Start production server
npm run start:prod

# Or start in watch/development mode
npm run start:dev
```
