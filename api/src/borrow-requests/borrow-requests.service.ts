import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const DEFAULT_FINE_RATE_PER_DAY = 1;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveBookId(bookIdInput: number | string): Promise<string> {
    const raw = String(bookIdInput);
    const direct = await this.prisma.book.findUnique({ where: { id: raw } });
    if (direct) return direct.id;

    const numeric = Number(bookIdInput);
    if (!isNaN(numeric) && numeric > 0) {
      const allBooks = await this.prisma.book.findMany({
        orderBy: { createdAt: 'asc' },
      });
      if (numeric <= allBooks.length) {
        return allBooks[numeric - 1].id;
      }
    }

    throw new BadRequestException(
      `Referenced book with ID "${bookIdInput}" does not exist`,
    );
  }

  async create(userId: string, dto: CreateBorrowRequestDto) {
    let targetBookIds: string[] = [];

    if (dto.bookIds && dto.bookIds.length > 0) {
      targetBookIds = await Promise.all(
        dto.bookIds.map((id) => this.resolveBookId(id)),
      );
    } else if (dto.bookId !== undefined) {
      targetBookIds = [await this.resolveBookId(dto.bookId)];
    } else {
      const readingListItems = await this.prisma.readingListItem.findMany({
        where: { userId },
        select: { bookId: true },
      });
      targetBookIds = readingListItems.map((item) => item.bookId);
    }

    if (targetBookIds.length === 0) {
      throw new BadRequestException(
        'No books provided or found in reading list',
      );
    }

    const uniqueBookIds = [...new Set(targetBookIds)];

    return this.prisma.$transaction(
      uniqueBookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            status: BorrowStatus.PENDING,
          },
          include: {
            book: true,
          },
        }),
      ),
    );
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
          },
        },
        book: true,
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`BorrowRequest with ID "${id}" not found`);
    }

    const dueDate = dto.dueDate ? new Date(dto.dueDate) : existing.dueDate;
    const returnedAt =
      dto.returnedAt !== undefined
        ? new Date(dto.returnedAt)
        : dto.status === BorrowStatus.RETURNED
          ? new Date()
          : existing.returnedAt;

    let fineAmount = existing.fineAmount;
    if (
      dto.status === BorrowStatus.RETURNED &&
      dueDate &&
      returnedAt &&
      returnedAt.getTime() > dueDate.getTime()
    ) {
      fineAmount = calculateFine(
        dueDate,
        returnedAt,
        dto.ratePerDay ?? DEFAULT_FINE_RATE_PER_DAY,
      ) as any;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        dueDate,
        returnedAt,
        fineAmount,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
          },
        },
        book: true,
      },
    });
  }
}
