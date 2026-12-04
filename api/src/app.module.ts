import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { GenresModule } from './genres/genres.module';
import { BooksModule } from './books/books.module';
import { UsersModule } from './users/users.module';
import { SpacesModule } from './spaces/spaces.module';
import { BookingsModule } from './bookings/bookings.module';
import { ReadingListModule } from './reading-list/reading-list.module';
import { BorrowRequestsModule } from './borrow-requests/borrow-requests.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),
    PrismaModule,
    AuthModule,
    GenresModule,
    BooksModule,
    UsersModule,
    SpacesModule,
    BookingsModule,
    ReadingListModule,
    BorrowRequestsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
