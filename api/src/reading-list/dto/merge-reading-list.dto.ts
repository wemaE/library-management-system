import { IsArray, IsString } from 'class-validator';

export class MergeReadingListDto {
  @IsArray()
  @IsString({ each: true })
  bookIds: string[];
}
