import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';
@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}
  async create(userId: number, dto: CreateBorrowRequestDto) {
    const requestedIds = dto.bookIds?.length
      ? [...new Set(dto.bookIds)]
      : dto.bookId
        ? [dto.bookId]
        : [];
    if (requestedIds.length === 0) {
      throw new BadRequestException('Provide either bookId or bookIds');
    }
    const defaultDue = new Date();
    defaultDue.setUTCDate(defaultDue.getUTCDate() + 14);
    const dueDate = dto.dueDate ? new Date(dto.dueDate) : defaultDue;
    const created = await this.prisma.$transaction(async (tx) => {
      const results = [];
      for (const bookId of requestedIds) {
        const book = await tx.book.findUnique({ where: { id: bookId } });
        if (!book) {
          throw new NotFoundException(`Book #${bookId} not found`);
        }
        if (book.availableCopies < 1) {
          throw new BadRequestException(
            `No available copies left for "${book.title}"`,
          );
        }
        const record = await tx.borrowRequest.create({
          data: {
            userId,
            bookId,
            dueDate,
            notes: dto.notes?.trim(),
          },
          include: {
            book: { include: { genre: true } },
          },
        });
        results.push(record);
      }
      return results;
    });
    if (!dto.bookIds?.length && dto.bookId) {
      return created[0];
    }
    return { requests: created };
  }
  async findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: { include: { genre: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
        book: { include: { genre: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.borrowRequest.findUnique({
        where: { id },
        include: { book: true },
      });
      if (!existing) {
        throw new NotFoundException(`BorrowRequest #${id} not found`);
      }
      if (
        dto.status === BorrowStatus.APPROVED &&
        existing.status === BorrowStatus.PENDING
      ) {
        if (existing.book.availableCopies < 1) {
          throw new BadRequestException(
            `No available copies left for "${existing.book.title}"`,
          );
        }
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { decrement: 1 } },
        });
      }
      if (
        dto.status === BorrowStatus.RETURNED &&
        (existing.status === BorrowStatus.APPROVED ||
          existing.status === BorrowStatus.OVERDUE)
      ) {
        await tx.book.update({
          where: { id: existing.bookId },
          data: {
            availableCopies: Math.min(
              existing.book.totalCopies,
              existing.book.availableCopies + 1,
            ),
          },
        });
      }
      let returnedAt = existing.returnedAt;
      let fineAmount = existing.fineAmount;
      if (dto.status === BorrowStatus.RETURNED) {
        returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
        fineAmount = calculateFine(
          existing.dueDate,
          returnedAt,
          dto.ratePerDay ?? 1.0,
        );
      }
      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: dto.status,
          returnedAt,
          fineAmount,
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
          book: { include: { genre: true } },
        },
      });
    });
  }
}