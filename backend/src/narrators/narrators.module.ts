import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NarratorsService } from './narrators.service';
import { NarratorsController } from './narrators.controller';
import { Narrator } from '../entities/narrator.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Narrator]), AuthModule],
  controllers: [NarratorsController],
  providers: [NarratorsService],
  exports: [NarratorsService],
})
export class NarratorsModule {}
