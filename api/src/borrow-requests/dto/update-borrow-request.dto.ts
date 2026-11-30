import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { BorrowStatus } from '../../generated/prisma/enums';
export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;
  @IsOptional()
  @IsDateString()
  returnedAt?: string;
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  ratePerDay?: number;
}