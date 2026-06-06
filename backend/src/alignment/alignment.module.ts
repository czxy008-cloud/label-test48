import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlignmentService } from './alignment.service';
import { AlignmentController } from './alignment.controller';
import { StoryTranscript } from '../entities/story-transcript.entity';
import { AudioMetadata } from '../entities/audio-metadata.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([StoryTranscript, AudioMetadata]), AuthModule],
  controllers: [AlignmentController],
  providers: [AlignmentService],
  exports: [AlignmentService],
})
export class AlignmentModule {}
