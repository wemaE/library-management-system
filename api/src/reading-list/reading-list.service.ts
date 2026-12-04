import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReadingListService {
  constructor(private readonly prisma: PrismaService) {}

  async merge(userId: string, bookIds: string[]) {
    const uniqueIds = [...new Set(bookIds)].filter(Boolean);
    if (uniqueIds.length === 0) {
      return this.findForUser(userId);
    }

    const validBooks = await this.prisma.book.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true },
    });

    await Promise.all(
      validBooks.map((book) =>
        this.prisma.readingListItem.upsert({
          where: {
            userId_bookId: {
              userId,
              bookId: book.id,
            },
          },
          update: {},
          create: {
            userId,
            bookId: book.id,
          },
        }),
      ),
    );

    return this.findForUser(userId);
  }

  async findForUser(userId: string) {
    return this.prisma.readingListItem.findMany({
      where: { userId },
      include: {
        book: {
          include: { genre: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
