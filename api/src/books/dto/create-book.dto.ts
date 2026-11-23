import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  author: string;

  @IsString()
  @IsNotEmpty()
  isbn: string;

  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'totalCopies must be a positive integer (minimum 1)' })
  totalCopies: number;

  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'genreId must be a positive integer (minimum 1)' })
  genreId: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0, { message: 'availableCopies cannot be negative' })
  availableCopies?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  publishedYear?: number;

  @IsOptional()
  @IsString()
  coverImage?: string;
}

