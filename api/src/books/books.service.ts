import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { QueryBookDto } from './dto/query-book.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveGenreId(genreIdInput: number | string): Promise<string> {
    const raw = String(genreIdInput);
    // 1. Direct ID match
    const directGenre = await this.prisma.genre.findUnique({
      where: { id: raw },
    });
    if (directGenre) return directGenre.id;

    // 2. Integer index/order fallback if numeric
    const numeric = Number(genreIdInput);
    if (!isNaN(numeric) && numeric > 0) {
      const allGenres = await this.prisma.genre.findMany({
        orderBy: { createdAt: 'asc' },
      });
      if (numeric <= allGenres.length) {
        return allGenres[numeric - 1].id;
      }
    }

    throw new BadRequestException(
      `Referenced genre with ID "${genreIdInput}" does not exist`,
    );
  }

  async findAll(query: QueryBookDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.BookWhereInput = {};

    if (query.genreId !== undefined) {
      try {
        const resolved = await this.resolveGenreId(query.genreId);
        where.genreId = resolved;
      } catch {
        where.genreId = String(query.genreId);
      }
    }

    if (query.search && query.search.trim().length > 0) {
      const searchTerm = query.search.trim();
      where.OR = [
        {
          title: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
        {
          author: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
      ];
    }

    const [total, books] = await Promise.all([
      this.prisma.book.count({ where }),
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: {
          genre: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
    ]);

    return {
      data: books,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        genre: true,
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
        },
      },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID "${id}" not found`);
    }

    return book;
  }

  async create(createBookDto: CreateBookDto) {
    // 1. Verify and resolve referenced genre
    const resolvedGenreId = await this.resolveGenreId(createBookDto.genreId);

    // 2. Verify ISBN uniqueness
    const existing = await this.prisma.book.findUnique({
      where: { isbn: createBookDto.isbn.trim() },
    });

    if (existing) {
      throw new ConflictException(
        `Book with ISBN "${createBookDto.isbn}" already exists`,
      );
    }

    const availableCopies =
      createBookDto.availableCopies !== undefined
        ? createBookDto.availableCopies
        : createBookDto.totalCopies;

    const description = createBookDto.description || createBookDto.summary;
    const summary = createBookDto.summary || createBookDto.description;

    return this.prisma.book.create({
      data: {
        title: createBookDto.title.trim(),
        author: createBookDto.author.trim(),
        isbn: createBookDto.isbn.trim(),
        totalCopies: createBookDto.totalCopies,
        availableCopies: availableCopies,
        genreId: resolvedGenreId,
        description: description,
        summary: summary,
        publishedYear: createBookDto.publishedYear,
        coverImage: createBookDto.coverImage,
      },
      include: {
        genre: true,
      },
    });
  }

  async update(id: string, updateBookDto: UpdateBookDto) {
    // 1. Verify book exists
    await this.findOne(id);

    // 2. If genreId provided, verify and resolve genre
    let resolvedGenreId: string | undefined;
    if (updateBookDto.genreId !== undefined) {
      resolvedGenreId = await this.resolveGenreId(updateBookDto.genreId);
    }

    // 3. If ISBN updated, verify uniqueness
    if (updateBookDto.isbn) {
      const existing = await this.prisma.book.findFirst({
        where: {
          id: { not: id },
          isbn: updateBookDto.isbn.trim(),
        },
      });

      if (existing) {
        throw new ConflictException(
          `Another book with ISBN "${updateBookDto.isbn}" already exists`,
        );
      }
    }

    return this.prisma.book.update({
      where: { id },
      data: {
        ...(updateBookDto.title && { title: updateBookDto.title.trim() }),
        ...(updateBookDto.author && { author: updateBookDto.author.trim() }),
        ...(updateBookDto.isbn && { isbn: updateBookDto.isbn.trim() }),
        ...(updateBookDto.totalCopies !== undefined && {
          totalCopies: updateBookDto.totalCopies,
        }),
        ...(updateBookDto.availableCopies !== undefined && {
          availableCopies: updateBookDto.availableCopies,
        }),
        ...(resolvedGenreId && { genreId: resolvedGenreId }),
        ...(updateBookDto.description !== undefined && {
          description: updateBookDto.description,
        }),
        ...(updateBookDto.summary !== undefined && {
          summary: updateBookDto.summary,
        }),
        ...(updateBookDto.publishedYear !== undefined && {
          publishedYear: updateBookDto.publishedYear,
        }),
        ...(updateBookDto.coverImage !== undefined && {
          coverImage: updateBookDto.coverImage,
        }),
      },
      include: {
        genre: true,
      },
    });
  }

  async remove(id: string) {
    const book = await this.findOne(id);

    await this.prisma.book.delete({
      where: { id },
    });

    return {
      message: `Book "${book.title}" successfully deleted`,
      id: book.id,
    };
  }
}

