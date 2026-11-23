import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateBookDto } from '../src/books/dto/create-book.dto';
import { CreateGenreDto } from '../src/genres/dto/create-genre.dto';
import { RegisterDto } from '../src/auth/dto/register.dto';
import { LoginDto } from '../src/auth/dto/login.dto';
import { QueryBookDto } from '../src/books/dto/query-book.dto';
import { readFileSync, existsSync } from 'fs';
import * as path from 'path';

describe('API Flow & Integration Verification', () => {
  describe('DTO Validation Rules', () => {
    it('should reject CreateBookDto with missing required fields', async () => {
      const invalid = plainToInstance(CreateBookDto, {});
      const errors = await validate(invalid);

      const propertyNames = errors.map((e) => e.property);
      expect(propertyNames).toContain('title');
      expect(propertyNames).toContain('author');
      expect(propertyNames).toContain('isbn');
      expect(propertyNames).toContain('totalCopies');
      expect(propertyNames).toContain('genreId');
    });

    it('should reject CreateBookDto with negative or zero totalCopies', async () => {
      const invalid = plainToInstance(CreateBookDto, {
        title: 'Valid Title',
        author: 'Valid Author',
        isbn: '9780123456789',
        totalCopies: 0,
        genreId: 1,
      });
      const errors = await validate(invalid);
      expect(errors.some((e) => e.property === 'totalCopies')).toBe(true);
    });

    it('should reject CreateBookDto with non-integer or non-positive genreId', async () => {
      const invalid = plainToInstance(CreateBookDto, {
        title: 'Valid Title',
        author: 'Valid Author',
        isbn: '9780123456789',
        totalCopies: 5,
        genreId: -1,
      });
      const errors = await validate(invalid);
      expect(errors.some((e) => e.property === 'genreId')).toBe(true);
    });

    it('should accept valid CreateBookDto', async () => {
      const valid = plainToInstance(CreateBookDto, {
        title: 'Valid Title',
        author: 'Valid Author',
        isbn: '9780123456789',
        totalCopies: 5,
        genreId: 1,
        description: 'A great book',
      });
      const errors = await validate(valid);
      expect(errors.length).toBe(0);
    });

    it('should reject RegisterDto with invalid email or short password', async () => {
      const invalid = plainToInstance(RegisterDto, {
        email: 'invalid-email',
        name: 'Jane Doe',
        password: '123',
      });
      const errors = await validate(invalid);
      const propertyNames = errors.map((e) => e.property);
      expect(propertyNames).toContain('email');
      expect(propertyNames).toContain('password');
    });

    it('should accept valid RegisterDto and LoginDto', async () => {
      const validRegister = plainToInstance(RegisterDto, {
        email: 'jane@example.com',
        name: 'Jane Doe',
        password: 'securePassword123',
      });
      expect((await validate(validRegister)).length).toBe(0);

      const validLogin = plainToInstance(LoginDto, {
        email: 'jane@example.com',
        password: 'securePassword123',
      });
      expect((await validate(validLogin)).length).toBe(0);
    });

    it('should validate CreateGenreDto', async () => {
      const invalid = plainToInstance(CreateGenreDto, {});
      expect((await validate(invalid)).some((e) => e.property === 'name')).toBe(
        true,
      );

      const valid = plainToInstance(CreateGenreDto, {
        name: 'Science',
        slug: 'science',
      });
      expect((await validate(valid)).length).toBe(0);
    });

    it('should validate QueryBookDto pagination defaults', async () => {
      const query = plainToInstance(QueryBookDto, {
        page: 2,
        limit: 20,
        search: 'Dune',
      });
      expect((await validate(query)).length).toBe(0);
      expect(query.page).toBe(2);
      expect(query.limit).toBe(20);
    });
  });

  describe('Postman Collection Validation', () => {
    it('should have valid docs/postman_collection.json', () => {
      const postmanPath = path.join(
        __dirname,
        '../../docs/postman_collection.json',
      );
      expect(existsSync(postmanPath)).toBe(true);

      const content = readFileSync(postmanPath, 'utf-8');
      const parsed = JSON.parse(content);

      expect(parsed.info.name).toBe('Library Management System API');
      expect(Array.isArray(parsed.item)).toBe(true);
      expect(parsed.item.length).toBeGreaterThanOrEqual(4);

      const groupNames = parsed.item.map((item: any) => item.name);
      expect(groupNames).toContain('Authentication');
      expect(groupNames).toContain('Genres');
      expect(groupNames).toContain('Books');
    });
  });

  describe('File Structure Verification', () => {
    const requiredFiles = [
      'api/prisma/schema.prisma',
      'api/prisma/seed.ts',
      'api/src/prisma/prisma.service.ts',
      'api/.env.example',
      'api/src/genres/genres.controller.ts',
      'api/src/genres/genres.service.ts',
      'api/src/genres/genres.module.ts',
      'api/src/books/books.controller.ts',
      'api/src/books/books.service.ts',
      'api/src/books/books.module.ts',
      'api/src/books/dto/create-book.dto.ts',
      'api/src/books/dto/update-book.dto.ts',
      'api/src/auth/auth.controller.ts',
      'api/src/auth/auth.service.ts',
      'api/src/auth/auth.module.ts',
      'api/src/auth/jwt.strategy.ts',
      'api/src/auth/jwt-auth.guard.ts',
      'api/src/auth/roles.decorator.ts',
      'api/src/auth/roles.guard.ts',
      'docs/postman_collection.json',
    ];

    it.each(requiredFiles)('should verify existence of %s', (filePath) => {
      const fullPath = path.join(__dirname, '../../', filePath);
      expect(existsSync(fullPath)).toBe(true);
    });
  });
});

