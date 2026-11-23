import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';
import { Genre } from '@prisma/client';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  async create(createGenreDto: CreateGenreDto): Promise<Genre> {
    const slug = createGenreDto.slug || this.generateSlug(createGenreDto.name);

    // Check for existing genre with identical name or slug
    const existing = await this.prisma.genre.findFirst({
      where: {
        OR: [{ name: createGenreDto.name }, { slug: slug }],
      },
    });

    if (existing) {
      throw new ConflictException(
        `Genre with name "${createGenreDto.name}" or slug "${slug}" already exists`,
      );
    }

    return this.prisma.genre.create({
      data: {
        name: createGenreDto.name,
        slug: slug,
        description: createGenreDto.description,
      },
    });
  }

  async findAll(): Promise<Genre[]> {
    return this.prisma.genre.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string): Promise<Genre> {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: {
        _count: {
          select: { books: true },
        },
      },
    });

    if (!genre) {
      throw new NotFoundException(`Genre with ID "${id}" not found`);
    }

    return genre;
  }

  async update(id: string, updateGenreDto: UpdateGenreDto): Promise<Genre> {
    await this.findOne(id);

    const slug = updateGenreDto.slug
      ? updateGenreDto.slug
      : updateGenreDto.name
        ? this.generateSlug(updateGenreDto.name)
        : undefined;

    if (updateGenreDto.name || slug) {
      const conflict = await this.prisma.genre.findFirst({
        where: {
          id: { not: id },
          OR: [
            ...(updateGenreDto.name ? [{ name: updateGenreDto.name }] : []),
            ...(slug ? [{ slug }] : []),
          ],
        },
      });

      if (conflict) {
        throw new ConflictException(
          `Another genre with name "${updateGenreDto.name}" or slug "${slug}" already exists`,
        );
      }
    }

    return this.prisma.genre.update({
      where: { id },
      data: {
        ...(updateGenreDto.name && { name: updateGenreDto.name }),
        ...(slug && { slug }),
        ...(updateGenreDto.description !== undefined && {
          description: updateGenreDto.description,
        }),
      },
    });
  }

  async remove(id: string): Promise<Genre> {
    await this.findOne(id);

    // Verify if books exist referencing this genre
    const bookCount = await this.prisma.book.count({
      where: { genreId: id },
    });

    if (bookCount > 0) {
      throw new ConflictException(
        `Cannot delete genre with ID "${id}" because it is associated with ${bookCount} book(s)`,
      );
    }

    return this.prisma.genre.delete({
      where: { id },
    });
  }
}

