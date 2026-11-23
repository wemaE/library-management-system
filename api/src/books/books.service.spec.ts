import { Test, TestingModule } from '@nestjs/testing';
import { BooksService } from './books.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

describe('BooksService', () => {
  let service: BooksService;
  let prisma: PrismaService;

  const mockGenre = {
    id: 'genre-uuid-1',
    name: 'Classics',
    slug: 'classics',
  };

  const mockBook = {
    id: 'book-uuid-1',
    title: '1984',
    author: 'George Orwell',
    isbn: '9780451524935',
    totalCopies: 6,
    availableCopies: 6,
    genreId: 'genre-uuid-1',
    genre: mockGenre,
    description: 'Dystopian novel',
    summary: 'Dystopian novel',
    publishedYear: 1949,
    coverImage: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPrismaService = {
    book: {
      count: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    genre: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
    prisma = module.get<PrismaService>(PrismaService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should paginate and filter books', async () => {
      mockPrismaService.genre.findMany.mockResolvedValue([mockGenre]);
      mockPrismaService.book.count.mockResolvedValue(1);
      mockPrismaService.book.findMany.mockResolvedValue([mockBook]);

      const result = await service.findAll({
        page: 1,
        limit: 10,
        search: 'George',
        genreId: 1,
      });

      expect(result.data).toEqual([mockBook]);
      expect(result.meta).toEqual({
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
      expect(mockPrismaService.book.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 10,
          where: expect.objectContaining({
            genreId: 'genre-uuid-1',
            OR: [
              { title: { contains: 'George', mode: 'insensitive' } },
              { author: { contains: 'George', mode: 'insensitive' } },
            ],
          }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a book with genre and reviews', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue(mockBook);

      const result = await service.findOne('book-uuid-1');
      expect(result).toEqual(mockBook);
    });

    it('should throw NotFoundException if book does not exist', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create a book when genre exists and isbn is unique', async () => {
      mockPrismaService.genre.findMany.mockResolvedValue([mockGenre]);
      mockPrismaService.genre.findUnique.mockResolvedValue(mockGenre);
      mockPrismaService.book.findUnique.mockResolvedValue(null);
      mockPrismaService.book.create.mockResolvedValue(mockBook);

      const dto = {
        title: '1984',
        author: 'George Orwell',
        isbn: '9780451524935',
        totalCopies: 6,
        genreId: 1,
      };

      const result = await service.create(dto);
      expect(result).toEqual(mockBook);
    });

    it('should throw BadRequestException if genre does not exist', async () => {
      mockPrismaService.genre.findUnique.mockResolvedValue(null);
      mockPrismaService.genre.findMany.mockResolvedValue([]);

      const dto = {
        title: '1984',
        author: 'George Orwell',
        isbn: '9780451524935',
        totalCopies: 6,
        genreId: 999,
      };

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException if isbn already exists', async () => {
      mockPrismaService.genre.findMany.mockResolvedValue([mockGenre]);
      mockPrismaService.genre.findUnique.mockResolvedValue(mockGenre);
      mockPrismaService.book.findUnique.mockResolvedValue(mockBook);

      const dto = {
        title: '1984',
        author: 'George Orwell',
        isbn: '9780451524935',
        totalCopies: 6,
        genreId: 1,
      };

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should remove book and return confirmation', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue(mockBook);
      mockPrismaService.book.delete.mockResolvedValue(mockBook);

      const result = await service.remove('book-uuid-1');
      expect(result).toEqual({
        message: 'Book "1984" successfully deleted',
        id: 'book-uuid-1',
      });
      expect(mockPrismaService.book.delete).toHaveBeenCalledWith({
        where: { id: 'book-uuid-1' },
      });
    });
  });
});

