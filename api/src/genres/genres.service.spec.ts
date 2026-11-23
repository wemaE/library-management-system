import { Test, TestingModule } from '@nestjs/testing';
import { GenresService } from './genres.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('GenresService', () => {
  let service: GenresService;
  let prisma: PrismaService;

  const mockGenre = {
    id: 'genre-uuid-1',
    name: 'Classics',
    slug: 'classics',
    description: 'Timeless literature',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPrismaService = {
    genre: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    book: {
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GenresService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<GenresService>(GenresService);
    prisma = module.get<PrismaService>(PrismaService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a genre with generated slug', async () => {
      mockPrismaService.genre.findFirst.mockResolvedValue(null);
      mockPrismaService.genre.create.mockResolvedValue(mockGenre);

      const result = await service.create({
        name: 'Classics',
        description: 'Timeless literature',
      });

      expect(mockPrismaService.genre.findFirst).toHaveBeenCalledWith({
        where: { OR: [{ name: 'Classics' }, { slug: 'classics' }] },
      });
      expect(result).toEqual(mockGenre);
    });

    it('should throw ConflictException if genre name or slug exists', async () => {
      mockPrismaService.genre.findFirst.mockResolvedValue(mockGenre);

      await expect(
        service.create({ name: 'Classics' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return all genres', async () => {
      mockPrismaService.genre.findMany.mockResolvedValue([mockGenre]);

      const result = await service.findAll();
      expect(result).toEqual([mockGenre]);
      expect(mockPrismaService.genre.findMany).toHaveBeenCalledWith({
        orderBy: { name: 'asc' },
      });
    });
  });

  describe('findOne', () => {
    it('should return genre by id', async () => {
      mockPrismaService.genre.findUnique.mockResolvedValue(mockGenre);

      const result = await service.findOne('genre-uuid-1');
      expect(result).toEqual(mockGenre);
    });

    it('should throw NotFoundException if genre not found', async () => {
      mockPrismaService.genre.findUnique.mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove genre if no books are associated', async () => {
      mockPrismaService.genre.findUnique.mockResolvedValue(mockGenre);
      mockPrismaService.book.count.mockResolvedValue(0);
      mockPrismaService.genre.delete.mockResolvedValue(mockGenre);

      const result = await service.remove('genre-uuid-1');
      expect(result).toEqual(mockGenre);
      expect(mockPrismaService.genre.delete).toHaveBeenCalledWith({
        where: { id: 'genre-uuid-1' },
      });
    });

    it('should throw ConflictException if books are associated', async () => {
      mockPrismaService.genre.findUnique.mockResolvedValue(mockGenre);
      mockPrismaService.book.count.mockResolvedValue(3);

      await expect(service.remove('genre-uuid-1')).rejects.toThrow(
        ConflictException,
      );
    });
  });
});

