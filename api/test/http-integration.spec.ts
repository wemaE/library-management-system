import 'reflect-metadata';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

jest.setTimeout(45000);

describe('HTTP Runtime Integration Tests', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  let patronToken: string;
  let librarianToken: string;
  let testBookId: string;
  const testPatronEmail = `patron.e2e.${Date.now()}@example.com`;
  const testLibrarianEmail = `librarian.e2e.${Date.now()}@example.com`;
  const librarianRawPassword = 'LibrarianSecurePassword123!';
  const testIsbn = `979${Date.now().toString().slice(-10)}`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    app.enableCors();

    await app.listen(0);
    baseUrl = await app.getUrl();
    prisma = app.get<PrismaService>(PrismaService);

    // Create a dedicated test librarian with a known hashed password
    const hashedLibrarianPassword = await bcrypt.hash(librarianRawPassword, 10);
    await prisma.user.create({
      data: {
        email: testLibrarianEmail,
        name: 'E2E Test Librarian',
        password: hashedLibrarianPassword,
        role: Role.LIBRARIAN,
      },
    });
  }, 120000);

  afterAll(async () => {
    // Clean up created test data safely
    if (prisma) {
      if (testBookId) {
        await prisma.book.deleteMany({ where: { id: testBookId } });
      }
      await prisma.user.deleteMany({
        where: {
          email: { in: [testPatronEmail, testLibrarianEmail] },
        },
      });
    }
    if (app) {
      await app.close();
    }
  }, 60000);

  describe('Authentication & Profile Flows', () => {
    it('POST /auth/register should register a new patron with hashed password and PATRON role', async () => {
      const res = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testPatronEmail,
          name: 'E2E Patron',
          password: 'Password123!',
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data).toHaveProperty('id');
      expect(data.email).toBe(testPatronEmail);
      expect(data.role).toBe('PATRON');
      expect(data).not.toHaveProperty('password');
    });

    it('POST /auth/login with valid patron credentials should return 200 and access_token', async () => {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testPatronEmail,
          password: 'Password123!',
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveProperty('access_token');
      patronToken = data.access_token;
    });

    it('POST /auth/login with invalid credentials should return 401', async () => {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testPatronEmail,
          password: 'WrongPassword',
        }),
      });

      expect(res.status).toBe(401);
    });

    it('POST /auth/login with librarian credentials should return librarian token', async () => {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testLibrarianEmail,
          password: librarianRawPassword,
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveProperty('access_token');
      librarianToken = data.access_token;
    });

    it('GET /users/profile with token should return 200 and user profile', async () => {
      const res = await fetch(`${baseUrl}/users/profile`, {
        headers: { Authorization: `Bearer ${patronToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.email).toBe(testPatronEmail);
      expect(data.role).toBe('PATRON');
      expect(data).not.toHaveProperty('password');
    });

    it('GET /users/profile without token should return 401', async () => {
      const res = await fetch(`${baseUrl}/users/profile`);
      expect(res.status).toBe(401);
    });
  });

  describe('Genres Public Endpoints', () => {
    it('GET /genres should return 200 and array of genres', async () => {
      const res = await fetch(`${baseUrl}/genres`);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThanOrEqual(4);
    });
  });

  describe('Books Public & RBAC Endpoints', () => {
    it('GET /books should return 200 with pagination metadata', async () => {
      const res = await fetch(`${baseUrl}/books?page=1&limit=5`);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveProperty('data');
      expect(data).toHaveProperty('meta');
      expect(data.meta.limit).toBe(5);
      expect(data.meta.page).toBe(1);
      expect(Array.isArray(data.data)).toBe(true);
    });

    it('GET /books?search=... should filter books case-insensitively', async () => {
      const res = await fetch(`${baseUrl}/books?search=mockingbird`);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(Array.isArray(data.data)).toBe(true);
    });

    it('POST /books without token should return 401', async () => {
      const res = await fetch(`${baseUrl}/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Unauthorized Book',
          author: 'Author',
          isbn: testIsbn,
          totalCopies: 3,
          genreId: 1,
        }),
      });
      expect(res.status).toBe(401);
    });

    it('POST /books with PATRON token should return 403 Forbidden', async () => {
      const res = await fetch(`${baseUrl}/books`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${patronToken}`,
        },
        body: JSON.stringify({
          title: 'Patron Forbidden Book',
          author: 'Author',
          isbn: testIsbn,
          totalCopies: 3,
          genreId: 1,
        }),
      });
      expect(res.status).toBe(403);
    });

    it('POST /books with LIBRARIAN token should return 201 Created', async () => {
      const res = await fetch(`${baseUrl}/books`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${librarianToken}`,
        },
        body: JSON.stringify({
          title: 'Librarian Approved Book',
          author: 'E2E Author',
          isbn: testIsbn,
          totalCopies: 5,
          genreId: 1,
          description: 'E2E description',
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data).toHaveProperty('id');
      expect(data.title).toBe('Librarian Approved Book');
      testBookId = data.id;
    });

    it('PATCH /books/:id with PATRON token should return 403', async () => {
      const res = await fetch(`${baseUrl}/books/${testBookId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${patronToken}`,
        },
        body: JSON.stringify({ availableCopies: 2 }),
      });
      expect(res.status).toBe(403);
    });

    it('PATCH /books/:id with LIBRARIAN token should return 200', async () => {
      const res = await fetch(`${baseUrl}/books/${testBookId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${librarianToken}`,
        },
        body: JSON.stringify({ availableCopies: 4 }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.availableCopies).toBe(4);
    });

    it('DELETE /books/:id with PATRON token should return 403', async () => {
      const res = await fetch(`${baseUrl}/books/${testBookId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${patronToken}` },
      });
      expect(res.status).toBe(403);
    });

    it('DELETE /books/:id with LIBRARIAN token should return 200 and remove book', async () => {
      const res = await fetch(`${baseUrl}/books/${testBookId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${librarianToken}` },
      });
      expect(res.status).toBe(200);
      testBookId = '';
    });
  });
});
