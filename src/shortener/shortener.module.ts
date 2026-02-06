import { Module } from '@nestjs/common';
import { ShortenerService } from './shortener.service';
import { ShortenerController } from './shortener.controller';
import { DbModule } from '../db/db.module';
import { ShortenerRepository } from './shortener.repository';

@Module({
  controllers: [ShortenerController],
  providers: [ShortenerService, ShortenerRepository],
  imports: [DbModule],
})
export class ShortenerModule {}
