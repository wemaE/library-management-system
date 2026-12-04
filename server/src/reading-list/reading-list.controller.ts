import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ReadingListService } from './reading-list.service';
import { MergeReadingListDto } from './dto/merge-reading-list.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('reading-list')
@UseGuards(JwtAuthGuard)
export class ReadingListController {
  constructor(private readonly readingListService: ReadingListService) {}

  @Post('merge')
  merge(@Req() req: any, @Body() dto: MergeReadingListDto) {
    return this.readingListService.merge(req.user.id, dto.bookIds);
  }

  @Get()
  findMine(@Req() req: any) {
    return this.readingListService.findForUser(req.user.id);
  }
}
