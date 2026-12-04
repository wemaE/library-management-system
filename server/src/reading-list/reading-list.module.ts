import { Module } from '@nestjs/common';
import { ReadingListService } from './reading-list.service';
import { ReadingListController } from './reading-list.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [ReadingListController],
  providers: [ReadingListService],
  exports: [ReadingListService],
})
export class ReadingListModule {}
