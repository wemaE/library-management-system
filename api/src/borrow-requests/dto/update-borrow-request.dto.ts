import { IsEnum, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';
import { BorrowStatus } from '@prisma/client';
import { Type } from 'class-transformer';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsDateString()
  returnedAt?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  ratePerDay?: number;
}
