import { Module } from '@nestjs/common';
import { BookingsController, SpacesController } from './bookings.controller';
import { BookingsService } from './bookings.service';
@Module({
  controllers: [BookingsController, SpacesController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}