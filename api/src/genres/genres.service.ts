import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';
function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
function isPrismaError(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === code
  );
}
@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}
  async create(dto: CreateGenreDto) {
    const slug = dto.slug ?? toSlug(dto.name);
    try {
      return await this.prisma.genre.create({
        data: {
          name: dto.name.trim(),
          slug,
          description: dto.description?.trim(),
        },
      });
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw new ConflictException('Genre name or slug already exists');
      }
      throw error;
    }
  }
  async findAll() {
    return this.prisma.genre.findMany({
      include: {
        _count: { select: { books: true } },
      },
      orderBy: { id: 'asc' },
    });
  }
  async findOne(id: number) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: {
        books: {
          orderBy: { id: 'asc' },
        },
      },
    });
    if (!genre) {
      throw new NotFoundException(`Genre #${id} not found`);
    }
    return genre;
  }
  async update(id: number, dto: UpdateGenreDto) {
    await this.findOne(id);
    try {
      return await this.prisma.genre.update({
        where: { id },
        data: {
          name: dto.name?.trim(),
          slug: dto.slug,
          description: dto.description?.trim(),
        },
      });
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw new ConflictException('Genre name or slug already exists');
      }
      throw error;
    }
  }
  async remove(id: number) {
    await this.findOne(id);
    try {
      return await this.prisma.genre.delete({
        where: { id },
      });
    } catch (error) {
      if (isPrismaError(error, 'P2003')) {
        throw new ConflictException(
          'Cannot delete genre while books are still assigned to it',
        );
      }
      throw error;
    }
  }
}