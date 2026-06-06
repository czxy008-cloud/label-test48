import {
  Controller,
  Get,
  Post,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Request,
  Body,
  Patch,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AudioService } from './audio.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('audio')
export class AudioController {
  constructor(private readonly audioService: AudioService) {}

  @Post('upload/:storyId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  @UseInterceptors(FileInterceptor('file'))
  uploadAudio(
    @Param('storyId') storyId: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ) {
    return this.audioService.uploadAudio(storyId, file, req.user.id);
  }

  @Get('story/:storyId')
  findByStoryId(@Param('storyId') storyId: string) {
    return this.audioService.findByStoryId(storyId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.audioService.findOne(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  delete(@Param('id') id: string) {
    return this.audioService.delete(id);
  }

  @Get(':id/waveform')
  getWaveform(@Param('id') id: string) {
    return this.audioService.getWaveform(id);
  }

  @Patch(':id/waveform')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  updateWaveform(@Param('id') id: string, @Body() body: { waveformData: number[] }) {
    return this.audioService.updateWaveform(id, body.waveformData);
  }
}
