import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  author: string;
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  isbn: string;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalCopies: number;
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  availableCopies?: number;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  genreId: number;
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2100)
  publishedYear?: number;
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;
}