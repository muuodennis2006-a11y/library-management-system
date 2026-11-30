import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
export class CreateGenreDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase alphanumeric words separated by hyphens',
  })
  @MaxLength(120)
  slug?: string;
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}