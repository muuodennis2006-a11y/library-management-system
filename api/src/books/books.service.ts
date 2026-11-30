import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { QueryBooksDto } from './dto/query-books.dto';
import { UpdateBookDto } from './dto/update-book.dto';
function isPrismaError(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === code
  );
}
@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}
  async create(dto: CreateBookDto) {
    const genre = await this.prisma.genre.findUnique({
      where: { id: dto.genreId },
    });
    if (!genre) {
      throw new BadRequestException(`Genre #${dto.genreId} does not exist`);
    }
    const availableCopies = dto.availableCopies ?? dto.totalCopies;
    if (availableCopies > dto.totalCopies) {
      throw new BadRequestException(
        'availableCopies cannot exceed totalCopies',
      );
    }
    try {
      return await this.prisma.book.create({
        data: {
          title: dto.title.trim(),
          author: dto.author.trim(),
          isbn: dto.isbn.trim(),
          totalCopies: dto.totalCopies,
          availableCopies,
          genreId: dto.genreId,
          publishedYear: dto.publishedYear,
          description: dto.description?.trim(),
        },
        include: { genre: true },
      });
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw new ConflictException('A book with this ISBN already exists');
      }
      throw error;
    }
  }
  async findAll(query: QueryBooksDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const take = limit;
    const where: Prisma.BookWhereInput = {};
    if (query.genreId !== undefined) {
      where.genreId = query.genreId;
    }
    const trimmedSearch = query.search?.trim();
    if (trimmedSearch) {
      where.OR = [
        { title: { contains: trimmedSearch, mode: 'insensitive' } },
        { author: { contains: trimmedSearch, mode: 'insensitive' } },
      ];
    }
    const [data, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take,
        include: { genre: true },
        orderBy: { id: 'asc' },
      }),
      this.prisma.book.count({ where }),
    ]);
    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) {
      throw new NotFoundException(`Book #${id} not found`);
    }
    return book;
  }
  async update(id: number, dto: UpdateBookDto) {
    const existing = await this.findOne(id);
    if (dto.genreId !== undefined) {
      const genre = await this.prisma.genre.findUnique({
        where: { id: dto.genreId },
      });
      if (!genre) {
        throw new BadRequestException(`Genre #${dto.genreId} does not exist`);
      }
    }
    const nextTotal = dto.totalCopies ?? existing.totalCopies;
    const nextAvailable = dto.availableCopies ?? existing.availableCopies;
    if (nextAvailable > nextTotal) {
      throw new BadRequestException(
        'availableCopies cannot exceed totalCopies',
      );
    }
    try {
      return await this.prisma.book.update({
        where: { id },
        data: {
          title: dto.title?.trim(),
          author: dto.author?.trim(),
          isbn: dto.isbn?.trim(),
          totalCopies: dto.totalCopies,
          availableCopies: dto.availableCopies,
          genreId: dto.genreId,
          publishedYear: dto.publishedYear,
          description: dto.description?.trim(),
        },
        include: { genre: true },
      });
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw new ConflictException('A book with this ISBN already exists');
      }
      throw error;
    }
  }
  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.book.delete({
      where: { id },
    });
  }
}